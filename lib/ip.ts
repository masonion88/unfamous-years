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

/** What an IP hash is for: the submission limit, or stamps. */
export type IpHashPurpose = "submit" | "stamp";

/**
 * HMAC-SHA256 of `purpose:ip`, keyed with IP_HASH_SECRET. The key means a
 * stored hash can't be reversed by hashing every IPv4 address. The purpose
 * means the same IP hashes differently for the submission limit ("submit:")
 * and for stamps ("stamp:"), so a stamp can't be matched to a submission.
 * Raw IPs are never stored.
 */
export function hashIp(purpose: IpHashPurpose, ip: string): string {
  const secret = process.env.IP_HASH_SECRET;
  if (!secret) throw new Error("IP_HASH_SECRET is not set");
  return createHmac("sha256", secret).update(`${purpose}:${ip}`).digest("hex");
}
