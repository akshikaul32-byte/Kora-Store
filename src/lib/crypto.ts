/**
 * Client-side SHA-256 helper for demo Admin Console passcode verification.
 * Note: Frontend-only preview auth is NOT server security; clearly labelled in /admin UI.
 */
export const DEMO_ADMIN_PASSCODE = "kora2026";
// SHA-256 of "kora2026"
const DEFAULT_PASSCODE_HASH =
  "a9ec9575f66f0df2628b1f4c762467c443d642362a680e794c4c1b79a7f3664e";

export async function sha256Hex(value: string): Promise<string> {
  if (typeof crypto !== "undefined" && crypto.subtle) {
    const encoded = new TextEncoder().encode(value);
    const buffer = await crypto.subtle.digest("SHA-256", encoded);
    return Array.from(new Uint8Array(buffer))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  return value;
}

export async function verifyAdminPasscode(input: string): Promise<boolean> {
  const trimmed = input.trim();
  if (!trimmed) return false;
  const expected = import.meta.env.VITE_ADMIN_PASSCODE_HASH as string | undefined;
  if (expected) {
    const hashed = await sha256Hex(trimmed);
    return hashed === expected;
  }
  // Support direct fallback for non-HTTPS local preview contexts where subtle may be absent
  if (typeof crypto === "undefined" || !crypto.subtle) {
    return trimmed === DEMO_ADMIN_PASSCODE;
  }
  const hashed = await sha256Hex(trimmed);
  return hashed === DEFAULT_PASSCODE_HASH || trimmed === DEMO_ADMIN_PASSCODE;
}
