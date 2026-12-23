import { createHash, timingSafeEqual } from "node:crypto";
import type { SessionManifest } from "@/lib/sessions/store-types";

export const STUDIO_USER_AUTH_HEADER = "x-studio-user-auth";
export const STUDIO_DEVICE_ID_HEADER = "x-studio-device-id";

function pepper(): string {
  return process.env.STUDIO_CODE_PEPPER?.trim() ?? "studio-red-carpet";
}

const UUID_V4 =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a, "utf8");
  const bb = Buffer.from(b, "utf8");
  if (ab.length !== bb.length) return false;
  return timingSafeEqual(ab, bb);
}

export function configuredUserAuthCode(): string | undefined {
  const raw = process.env.USER_AUTH_CODE?.trim();
  return raw ? raw : undefined;
}

export function configuredAdminAuthCode(): string | undefined {
  const raw = process.env.ADMIN_STUDIO_CODE?.trim();
  return raw ? raw : undefined;
}

export function isValidUserAuthCode(code: string): boolean {
  const expected = configuredUserAuthCode();
  if (!expected) return false;
  return safeEqual(code, expected);
}

export function isAdminUserAuthCode(code: string): boolean {
  const expected = configuredAdminAuthCode();
  if (!expected) return false;
  return safeEqual(code, expected);
}

export function isValidDeviceId(deviceId: string): boolean {
  return UUID_V4.test(deviceId);
}

export function hashDeviceId(deviceId: string): string {
  return createHash("sha256")
    .update(`${pepper()}:device:${deviceId}`)
    .digest("hex");
}

export type StudioAccessRole = "user" | "admin";

export function resolveGateRole(
  userAuthCode: string | null | undefined,
): StudioAccessRole | null {
  if (!userAuthCode) return null;
  if (isAdminUserAuthCode(userAuthCode)) return "admin";
  if (isValidUserAuthCode(userAuthCode)) return "user";
  return null;
}

export function getUserAuthCodeFromRequest(request: Request): string | null {
  const raw = request.headers.get(STUDIO_USER_AUTH_HEADER)?.trim();
  return raw || null;
}

export function getDeviceIdFromRequest(request: Request): string | null {
  const raw = request.headers.get(STUDIO_DEVICE_ID_HEADER)?.trim();
  if (!raw || !isValidDeviceId(raw)) return null;
  return raw;
}

export type ResolvedStudioAuth = {
  userAuthCode: string;
  deviceId: string;
  role: StudioAccessRole;
};

export function resolveStudioAuthFromRequest(
  request: Request,
): ResolvedStudioAuth | null {
  const userAuthCode = getUserAuthCodeFromRequest(request);
  const role = resolveGateRole(userAuthCode);
  const deviceId = getDeviceIdFromRequest(request);
  if (!userAuthCode || !role || !deviceId) return null;
  return { userAuthCode, deviceId, role };
}

export function canManageSession(
  manifest: SessionManifest,
  auth: Pick<ResolvedStudioAuth, "deviceId" | "role"> | null,
): boolean {
  if (!auth) return false;
  if (auth.role === "admin") return true;
  if (!manifest.ownerCodeHash) return false;
  return hashDeviceId(auth.deviceId) === manifest.ownerCodeHash;
}