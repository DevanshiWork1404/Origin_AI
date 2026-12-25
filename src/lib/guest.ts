// Browser-only random guest session token. Only this opaque id is stored locally.
const KEY = "origin-guest-token";
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function getGuestToken(): string | null {
  if (typeof window === "undefined") return null;
  let t = localStorage.getItem(KEY);
  if (!t || !UUID_RE.test(t)) {
    t = crypto.randomUUID();
    localStorage.setItem(KEY, t);
  }
  return t;
}
