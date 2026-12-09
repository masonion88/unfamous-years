import "server-only";
import { createHmac } from "node:crypto";
import { headers } from "next/headers";

/**
 * The visitor's IP. Vercel overwrites x-forwarded-for with the real client IP
 * to prevent spoofing, so its first entry is trusted over x-real-ip, which
 * Vercel doesn't document as protected. Both caps (tried-too, submissions)
 * depend on this.
 */
export async function getClientIp(): Promise<string> {
  const h = await headers();
  return (
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    h.get("x-real-ip")?.trim() ||
    "unknown"
  );
}

/** Keyed hash, so stored values can't be reversed by hashing every IPv4 address. Raw IPs are never stored. */
export function hashIp(ip: string): string {
  const secret = process.env.IP_HASH_SECRET;
  if (!secret) throw new Error("IP_HASH_SECRET is not set");
  return createHmac("sha256", secret).update(ip).digest("hex");
}
