import type { DeliveryEstimate } from "@/types/store";
import { FREE_SHIPPING_THRESHOLD } from "./utils";

const METRO_PREFIX3 = new Set([
  "110", // New Delhi
  "122", // Gurugram
  "201", // Noida / Ghaziabad
  "380", // Ahmedabad
  "400", // Mumbai
  "411", // Pune
  "500", // Hyderabad
  "560", // Bengaluru
  "600", // Chennai
  "700", // Kolkata
]);

const REMOTE_PREFIX2 = new Set(["17", "19", "79"]);
const REMOTE_PREFIX3 = new Set(["370", "744"]);

const TIER2_PREFIX2 = new Set([
  "14", "16", "22", "30", "39", "44", "45", "46", "52", "53", "62", "64", "68", "75", "78", "80",
]);

export function isValidIndianPin(pin: string): boolean {
  return /^[1-9]\d{5}$/.test(pin.trim());
}

function addBusinessDays(start: Date, days: number): Date {
  const result = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  let remaining = days;
  while (remaining > 0) {
    result.setDate(result.getDate() + 1);
    if (result.getDay() !== 0) {
      // Skip Sundays
      remaining -= 1;
    }
  }
  return result;
}

function formatDay(date: Date): string {
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(date);
}

/** Deterministic Indian 6-digit PIN delivery zone estimator (zero randomness). */
export function estimateDelivery(
  rawPin: string,
  subtotal = 0,
  now: Date = new Date(),
): DeliveryEstimate | null {
  const pinCode = rawPin.trim();
  if (!isValidIndianPin(pinCode)) return null;

  const p2 = pinCode.slice(0, 2);
  const p3 = pinCode.slice(0, 3);

  let zone: DeliveryEstimate["zone"] = "tier3";
  let zoneLabel = "Standard Pan-India";
  let minDays = 5;
  let maxDays = 6;
  let baseFee = 149;
  let codAvailable = true;

  if (METRO_PREFIX3.has(p3)) {
    zone = "metro";
    zoneLabel = "Metro Express Hub";
    minDays = 2;
    maxDays = 3;
    baseFee = 99;
    codAvailable = true;
  } else if (REMOTE_PREFIX3.has(p3) || REMOTE_PREFIX2.has(p2)) {
    zone = "remote";
    zoneLabel = "Extended Service Zone";
    minDays = 6;
    maxDays = 8;
    baseFee = 199;
    codAvailable = subtotal <= 8000;
  } else if (TIER2_PREFIX2.has(p2)) {
    zone = "tier2";
    zoneLabel = "Regional Air Hub";
    minDays = 4;
    maxDays = 5;
    baseFee = 129;
    codAvailable = true;
  }

  const shippingFee = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : baseFee;
  const startDate = addBusinessDays(now, minDays);
  const endDate = addBusinessDays(now, maxDays);

  return {
    pinCode,
    zone,
    zoneLabel,
    minDays,
    maxDays,
    expectedDateText: `${formatDay(startDate)} – ${formatDay(endDate)}`,
    codAvailable,
    shippingFee,
  };
}
