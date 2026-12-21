import * as Select from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface KoraSelectOption<T extends string = string> {
  value: T;
  label: string;
}

interface KoraSelectProps<T extends string = string> {
  id?: string;
  value: T;
  onValueChange: (value: T) => void;
  options: Array<KoraSelectOption<T>>;
  ariaLabel?: string;
  className?: string;
  placeholder?: string;
}

/** Accessible Radix Select replacing native <select> for single chevron & pixel-perfect centering. */
export function KoraSelect<T extends string = string>({
  id,
  value,
  onValueChange,
  options,
  ariaLabel,
  className,
  placeholder,
}: KoraSelectProps<T>) {
  return (
    <Select.Root value={value} onValueChange={(v) => onValueChange(v as T)}>
      <Select.Trigger
        id={id}
        aria-label={ariaLabel}
        className={cn(
          "inline-flex items-center justify-between gap-2 whitespace-nowrap cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-accent-aa focus-visible:outline-offset-2",
          className,
        )}
      >
        <Select.Value placeholder={placeholder} />
        <Select.Icon asChild>
          <ChevronDown size={14} aria-hidden="true" className="shrink-0 opacity-75" />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content
          position="popper"
          sideOffset={6}
          className="z-[95] min-w-[var(--radix-select-trigger-width)] max-h-64 overflow-hidden rounded-2xl bg-card border border-line-strong shadow-elevated p-1.5"
        >
          <Select.Viewport className="space-y-0.5">
            {options.map((opt) => (
              <Select.Item
                key={opt.value}
                value={opt.value}
                className="relative flex items-center justify-between gap-3 px-3 py-2 rounded-xl text-xs font-medium text-ink cursor-pointer outline-none hover:bg-studio focus:bg-studio data-[state=checked]:bg-accent-soft data-[state=checked]:text-accent-aa data-[state=checked]:font-semibold"
              >
                <Select.ItemText>{opt.label}</Select.ItemText>
                <Select.ItemIndicator>
                  <Check size={13} aria-hidden="true" />
                </Select.ItemIndicator>
              </Select.Item>
            ))}
          </Select.Viewport>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}
