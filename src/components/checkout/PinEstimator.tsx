import { useState } from "react";
import { MapPin, CheckCircle2, AlertCircle } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { isValidIndianPin } from "@/lib/delivery";
import { formatINR } from "@/lib/utils";

interface PinEstimatorProps {
  compact?: boolean;
}

export function PinEstimator({ compact = false }: PinEstimatorProps) {
  const { pinCode, deliveryEstimate, setPinCode } = useStore();
  const [input, setInput] = useState(pinCode);
  const [error, setError] = useState("");

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = input.trim();
    if (!isValidIndianPin(cleaned)) {
      setError("Enter a valid 6-digit Indian PIN code (for example, 400001).");
      return;
    }
    setError("");
    setPinCode(cleaned);
  };

  return (
    <div className={compact ? "" : "p-4 rounded-2xl bg-canvas border border-line"}>
      <label
        htmlFor="pin-estimator-input"
        className="text-xs font-semibold text-ink flex items-center gap-1.5 mb-2"
      >
        <MapPin size={14} className="text-accent-aa" aria-hidden="true" />
        Check delivery &amp; COD availability
      </label>
      <form onSubmit={handleCheck} className="flex gap-2" noValidate>
        <input
          id="pin-estimator-input"
          type="text"
          inputMode="numeric"
          maxLength={6}
          value={input}
          onChange={(e) => {
            setInput(e.target.value.replace(/\D/g, "").slice(0, 6));
            if (error) setError("");
          }}
          placeholder="6-digit PIN (e.g. 560001)"
          aria-invalid={Boolean(error)}
          className="flex-1 h-11 px-3.5 rounded-xl bg-card border border-line-control text-sm text-ink placeholder:text-ink-muted tabular-nums"
        />
        <button
          type="submit"
          className="h-11 px-5 rounded-xl bg-ink text-white text-xs font-semibold hover:bg-ink/90 transition-colors shrink-0"
        >
          Check delivery
        </button>
      </form>

      {error && (
        <p role="alert" className="text-xs text-status-danger mt-2 flex items-center gap-1.5">
          <AlertCircle size={13} /> {error}
        </p>
      )}

      {!error && deliveryEstimate && (
        <div
          aria-live="polite"
          className="mt-3 p-3 rounded-xl bg-status-success-bg border border-status-success/20 text-xs text-status-success space-y-0.5"
        >
          <p className="font-semibold flex items-center gap-1.5">
            <CheckCircle2 size={14} />
            {deliveryEstimate.zoneLabel} · {deliveryEstimate.minDays}–{deliveryEstimate.maxDays} business days
          </p>
          <p className="text-ink-secondary">
            Expected {deliveryEstimate.expectedDateText} ·{" "}
            {deliveryEstimate.shippingFee === 0
              ? "Free shipping"
              : `Shipping ${formatINR(deliveryEstimate.shippingFee)}`}{" "}
            · {deliveryEstimate.codAvailable ? "COD available" : "Prepaid only"}
          </p>
        </div>
      )}
    </div>
  );
}
