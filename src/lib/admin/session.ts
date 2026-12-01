// Admin login sessions: a signed cookie that proves a password was entered, and by whom.
// The signing key is ADMIN_SESSION_SECRET (or the password itself), so changing
// the password logs out every existing session. Works in the proxy and on the server.

export const SESSION_COOKIE = "jf_admin";
export const SESSION_DAYS = 14;

function signingKey() {
  return process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_PASSWORD || "";
}

async function hmac(message: string) {
  const key = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(signingKey()), { name: "HMAC", hash: "SHA-256" }, false, ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message));
  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, "0")).join("");
}

// Cookie value: "<expires>.<user id>.<signature>".
export async function createSessionValue(userId: string) {
  const expires = Date.now() + SESSION_DAYS * 86400000;
  return `${expires}.${userId}.${await hmac(`admin:${userId}:${expires}`)}`;
}

// The id of the person a valid session belongs to, or null.
// Sessions from before personal logins ("<expires>.<signature>") belong to Jaider.
export async function sessionUser(value: string | undefined): Promise<string | null> {
  if (!value || !signingKey()) return null;
  const parts = value.split(".");
  const [expires, user, sig] = parts.length === 2 ? [parts[0], "", parts[1]] : parts;
  if (!expires || !sig || Number(expires) < Date.now() || !/^[a-z]*$/.test(user)) return null;
  const expected = await hmac(user ? `admin:${user}:${expires}` : `admin:${expires}`);
  if (expected.length !== sig.length) return null;
  let diff = 0;
  for (let i = 0; i < sig.length; i++) diff |= sig.charCodeAt(i) ^ expected.charCodeAt(i);
  return diff === 0 ? user || "jaider" : null;
}

export async function isValidSession(value: string | undefined) {
  return (await sessionUser(value)) !== null;
}
