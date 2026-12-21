import { Compass } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";

export function NotFoundPage() {
  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-20">
      <EmptyState
        asPageHeading
        icon={<Compass size={22} />}
        title="Page not found"
        description="That URL isn't part of the current KORA storefront. Head back to explore all 12 pieces."
        actionLabel="Return home"
        actionTo="/"
        secondaryLabel="Browse shop"
        secondaryTo="/shop"
      />
    </div>
  );
}
