import { ReactNode } from "react";
import { Link } from "react-router-dom";

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  actionTo?: string;
  onAction?: () => void;
  secondaryLabel?: string;
  secondaryTo?: string;
  asPageHeading?: boolean;
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  actionTo,
  onAction,
  secondaryLabel,
  secondaryTo,
  asPageHeading = false,
}: EmptyStateProps) {
  const HeadingTag = asPageHeading ? "h1" : "h2";
  return (
    <div className="bg-card border border-line rounded-bento px-6 py-16 text-center max-w-xl mx-auto">
      <div className="w-12 h-12 rounded-2xl bg-studio border border-line flex items-center justify-center mx-auto mb-5 text-ink">
        {icon}
      </div>
      <HeadingTag className="font-display text-2xl font-medium text-ink tracking-tight mb-2">
        {title}
      </HeadingTag>
      <p className="text-sm text-ink-secondary max-w-md mx-auto leading-relaxed mb-7">
        {description}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        {actionLabel && actionTo && (
          <Link
            to={actionTo}
            className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-full bg-ink text-white text-sm font-semibold hover:bg-ink/90 transition-colors"
          >
            {actionLabel}
          </Link>
        )}
        {actionLabel && onAction && !actionTo && (
          <button
            type="button"
            onClick={onAction}
            className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-full bg-ink text-white text-sm font-semibold hover:bg-ink/90 transition-colors"
          >
            {actionLabel}
          </button>
        )}
        {secondaryLabel && secondaryTo && (
          <Link
            to={secondaryTo}
            className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-full border border-line-control text-ink text-sm font-semibold hover:bg-studio transition-colors"
          >
            {secondaryLabel}
          </Link>
        )}
      </div>
    </div>
  );
}
