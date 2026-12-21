import { readStorage, writeStorage } from "@/lib/storage";
import type { NewsletterSubscriber } from "@/types/store";

const NEWSLETTER_KEY = "kora:v1:newsletter";
const VERSION = 1;

export function subscribeNewsletter(email: string): { ok: boolean; status: "added" | "exists" | "invalid" } {
  const cleaned = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleaned)) {
    return { ok: false, status: "invalid" };
  }
  const existing = readStorage<NewsletterSubscriber[]>(
    NEWSLETTER_KEY,
    VERSION,
    [],
    (v): v is NewsletterSubscriber[] => Array.isArray(v),
  );
  if (existing.some((sub) => sub.email === cleaned)) {
    return { ok: true, status: "exists" };
  }
  writeStorage(NEWSLETTER_KEY, VERSION, [
    { email: cleaned, subscribedAt: new Date().toISOString() },
    ...existing,
  ]);
  return { ok: true, status: "added" };
}
