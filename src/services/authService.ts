import { readStorage, removeStorage, writeStorage } from "@/lib/storage";
import { verifyAdminPasscode } from "@/lib/crypto";

const AUTH_KEY = "kora:v1:admin_auth";
const AUTH_VERSION = 1;
const TTL_MS = 2 * 60 * 60 * 1000; // 2 hours

interface StoredAdminSession {
  authenticatedAt: string;
  expiresAt: string;
}

function isSession(v: unknown): v is StoredAdminSession {
  return (
    Boolean(v) &&
    typeof v === "object" &&
    typeof (v as StoredAdminSession).expiresAt === "string"
  );
}

export function isAdminAuthenticated(): boolean {
  const session = readStorage<StoredAdminSession | null>(
    AUTH_KEY,
    AUTH_VERSION,
    null,
    isSession,
    "session",
  );
  if (!session) return false;
  const expired = new Date(session.expiresAt).getTime() <= Date.now();
  if (expired) {
    removeStorage(AUTH_KEY, "session");
    return false;
  }
  return true;
}

export async function loginAdmin(passcode: string): Promise<boolean> {
  const valid = await verifyAdminPasscode(passcode);
  if (!valid) return false;
  const now = Date.now();
  writeStorage<StoredAdminSession>(
    AUTH_KEY,
    AUTH_VERSION,
    {
      authenticatedAt: new Date(now).toISOString(),
      expiresAt: new Date(now + TTL_MS).toISOString(),
    },
    "session",
  );
  return true;
}

export function logoutAdmin(): void {
  removeStorage(AUTH_KEY, "session");
}
