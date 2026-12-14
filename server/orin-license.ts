// The ORIN desktop licence: `ORIN1.<base64url claims>.<base64url Ed25519 signature>`. The claims name the holder, plan
// and seats, and may bind the licence to one computer's hardware fingerprint (hardware-id.ts). Only the public key is
// kept here; the issuer holds the private half. ORIN_LICENSE_PUBLIC_KEY overrides it (tests, a new issuer key).
import { createPublicKey, verify, type KeyObject } from "node:crypto";
import { mkdir, readFile, rename, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { hardwareId, orinHome } from "./hardware-id.ts";

export const ORIN_TOKEN_HEADER = "ORIN1";
export const ORIN_TOKEN_PREFIX = `${ORIN_TOKEN_HEADER}.`;
export const ORIN_LICENSE_FILE = "license.key";
export const ORIN_GRACE_SECONDS = 14 * 24 * 60 * 60;

/** What a licence says. Times are epoch seconds. `hardware_id` binds it to one computer when present. */
export interface OrinLicenseClaims {
  v: 1;
  holder: string;
  plan: string;
  seats: number;
  issued_at: number;
  expires_at?: number;
  hardware_id?: string;
}

export type OrinLicenseStatus = "active" | "grace";
export type OrinLicenseRefusal = "malformed" | "version" | "signature" | "hardware" | "expired";

export type OrinLicenseVerification =
  | { ok: true; status: OrinLicenseStatus; claims: OrinLicenseClaims }
  | { ok: false; reason: OrinLicenseRefusal; claims: OrinLicenseClaims | null };

/** A public verification key. The matching private key is the issuer's and is never in this repository. */
const DEFAULT_PUBLIC_KEY = "MCowBQYDK2VwAyEA3aEkNYAJUovz7kVjpNRCaxvtEh1Uwtc4hqZLYOjWNrY=";

export function orinPublicKey(env: NodeJS.ProcessEnv = process.env): KeyObject | null {
  const raw = env.ORIN_LICENSE_PUBLIC_KEY?.trim() || DEFAULT_PUBLIC_KEY;
  try {
    return raw.includes("BEGIN PUBLIC KEY")
      ? createPublicKey(raw)
      : createPublicKey({ key: Buffer.from(raw, "base64"), format: "der", type: "spki" });
  } catch {
    return null;
  }
}

function claimsOf(record: Record<string, unknown>): OrinLicenseClaims | null {
  const { holder, plan, seats, issued_at, expires_at, hardware_id } = record;
  if (record.v !== 1) return null;
  if (typeof holder !== "string" || holder.length === 0) return null;
  if (typeof plan !== "string" || plan.length === 0) return null;
  if (typeof seats !== "number" || !Number.isInteger(seats) || seats < 1) return null;
  if (typeof issued_at !== "number" || !Number.isInteger(issued_at) || issued_at < 0) return null;
  if (expires_at !== undefined && (typeof expires_at !== "number" || !Number.isInteger(expires_at) || expires_at < 0)) return null;
  if (hardware_id !== undefined && (typeof hardware_id !== "string" || hardware_id.length === 0)) return null;
  return {
    v: 1, holder, plan, seats, issued_at,
    ...(expires_at === undefined ? {} : { expires_at }),
    ...(hardware_id === undefined ? {} : { hardware_id }),
  };
}

/** The claims a well-formed token carries, or why it cannot be read at all. Never trusts them: verify first. */
export function parseOrinLicense(token: string): { claims: OrinLicenseClaims; payload: string; signature: string } | { claims: null; reason: "malformed" | "version" } {
  const parts = token.trim().split(".");
  if (parts.length !== 3 || parts[0] !== ORIN_TOKEN_HEADER || !parts[1] || !parts[2]) return { claims: null, reason: "malformed" };
  let value: unknown;
  try {
    value = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
  } catch {
    return { claims: null, reason: "malformed" };
  }
  if (typeof value !== "object" || value === null || Array.isArray(value)) return { claims: null, reason: "malformed" };
  const record = value as Record<string, unknown>;
  if (record.v !== 1) return { claims: null, reason: "version" };
  const claims = claimsOf(record);
  return claims ? { claims, payload: parts[1], signature: parts[2] } : { claims: null, reason: "malformed" };
}

/**
 * Checks the signature, the optional hardware binding and the expiry. `active`: in force; `grace`: expired but inside
 * the grace period; refused as `expired` past it. A licence that names a computer is refused unless `hardwareId` is
 * that computer's.
 */
export function verifyOrinLicense(token: string, options: {
  publicKey?: KeyObject | null;
  hardwareId?: string;
  now?: number;
  graceSeconds?: number;
} = {}): OrinLicenseVerification {
  const parsed = parseOrinLicense(token);
  if (parsed.claims === null) return { ok: false, reason: parsed.reason, claims: null };
  const { claims } = parsed;
  const publicKey = options.publicKey === undefined ? orinPublicKey() : options.publicKey;
  if (publicKey === null) return { ok: false, reason: "signature", claims };
  let signed = false;
  try {
    signed = verify(null, Buffer.from(`${ORIN_TOKEN_HEADER}.${parsed.payload}`), publicKey, Buffer.from(parsed.signature, "base64url"));
  } catch {
    signed = false;
  }
  if (!signed) return { ok: false, reason: "signature", claims };
  if (claims.hardware_id !== undefined) {
    const own = options.hardwareId?.trim().toUpperCase();
    if (!own || own !== claims.hardware_id.toUpperCase()) return { ok: false, reason: "hardware", claims };
  }
  const now = options.now ?? Math.floor(Date.now() / 1000);
  if (claims.expires_at !== undefined) {
    const grace = options.graceSeconds ?? ORIN_GRACE_SECONDS;
    if (now >= claims.expires_at + grace) return { ok: false, reason: "expired", claims };
    if (now >= claims.expires_at) return { ok: true, status: "grace", claims };
  }
  return { ok: true, status: "active", claims };
}

/** The claim's expiry as an ISO date, or null for a perpetual licence. */
export function orinExpiresAt(claims: OrinLicenseClaims): string | null {
  return claims.expires_at === undefined ? null : new Date(claims.expires_at * 1000).toISOString();
}

/** Saves the licence in one step (a temporary file, then a rename), readable by this user only. */
export async function writeOrinLicense(home: string, token: string): Promise<string> {
  await mkdir(home, { recursive: true, mode: 0o700 });
  const path = join(home, ORIN_LICENSE_FILE);
  const temporary = `${path}.${process.pid}.tmp`;
  try {
    await writeFile(temporary, `${token.trim()}\n`, { mode: 0o600 });
    await rename(temporary, path);
    return path;
  } catch (error) {
    await unlink(temporary).catch(() => {});
    throw error;
  }
}

/** Reads and verifies `~/.orin/license.key` against this computer's hardware fingerprint and ORIN public key. */
export async function readOrinLicenseState(
  home: string = orinHome(),
  env: NodeJS.ProcessEnv = process.env,
): Promise<OrinLicenseVerification | { ok: false; reason: "absent"; claims: null }> {
  let token: string;
  try {
    token = await readFile(join(home, ORIN_LICENSE_FILE), "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return { ok: false, reason: "absent", claims: null };
    return { ok: false, reason: "malformed", claims: null };
  }
  const id = await hardwareId(home).catch(() => "");
  return verifyOrinLicense(token, { publicKey: orinPublicKey(env), ...(id ? { hardwareId: id } : {}) });
}
