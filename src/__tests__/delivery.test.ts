import { describe, expect, it } from "vitest";
import { estimateDelivery, isValidIndianPin } from "@/lib/delivery";

describe("delivery estimator", () => {
  it("validates 6-digit Indian PIN codes strictly", () => {
    expect(isValidIndianPin("560001")).toBe(true);
    expect(isValidIndianPin("400050")).toBe(true);
    expect(isValidIndianPin("012345")).toBe(false);
    expect(isValidIndianPin("5600")).toBe(false);
    expect(isValidIndianPin("abcdef")).toBe(false);
  });

  it("is deterministic for identical PIN and date", () => {
    const fixed = new Date("2026-12-21T10:00:00Z");
    const a = estimateDelivery("560001", 2000, fixed);
    const b = estimateDelivery("560001", 2000, fixed);
    expect(a).toEqual(b);
  });

  it("assigns faster ETA to metro hubs than tier2 and remote", () => {
    const fixed = new Date("2026-12-21T10:00:00Z");
    const metro = estimateDelivery("400001", 1000, fixed)!;
    const tier2 = estimateDelivery("302001", 1000, fixed)!;
    const remote = estimateDelivery("795001", 1000, fixed)!;
    expect(metro.minDays).toBeLessThan(tier2.minDays);
    expect(tier2.minDays).toBeLessThan(remote.minDays);
  });

  it("unlocks free shipping at INR 2,999+", () => {
    const paid = estimateDelivery("560001", 1990)!;
    const free = estimateDelivery("560001", 2999)!;
    expect(paid.shippingFee).toBe(99);
    expect(free.shippingFee).toBe(0);
  });
});
