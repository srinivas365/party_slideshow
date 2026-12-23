import { createHash, timingSafeEqual } from "node:crypto";
import type { SessionManifest } from "@/lib/sessions/store-types";

export const STUDIO_USER_AUTH_HEADER = "x-studio-user-auth";
export const STUDIO_EMPLOYEE_CODE_HEADER = "x-studio-employee-code";

/** @deprecated use STUDIO_EMPLOYEE_CODE_HEADER */
export const STUDIO_ACCESS_HEADER = STUDIO_EMPLOYEE_CODE_HEADER;

const FOUR_DIGITS = /^\d{4}$/;

function pepper(): string {
  return process.env.STUDIO_CODE_PEPPER?.trim() ?? "studio-red-carpet";
}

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

export function isValidUserAuthCode(code: string): boolean {
  const expected = configuredUserAuthCode();
  if (!expected) return false;
  return safeEqual(code, expected);
}

export function isValidEmployeeCode(code: string): boolean {
  return FOUR_DIGITS.test(code);
}

export function hashEmployeeCode(code: string): string {
  return createHash("sha256").update(`${pepper()}:emp:${code}`).digest("hex");
}

/** @deprecated use hashEmployeeCode */
export function hashAccessCode(code: string): string {
  return hashEmployeeCode(code);
}

function adminEmployeeCode(): string | undefined {
  const raw = process.env.ADMIN_STUDIO_CODE?.trim();
  return raw && FOUR_DIGITS.test(raw) ? raw : undefined;
}

export function isAdminEmployeeCode(code: string): boolean {
  const admin = adminEmployeeCode();
  if (!admin || !isValidEmployeeCode(code)) return false;
  return safeEqual(code, admin);
}

export type StudioAccessRole = "user" | "admin";

export function resolveEmployeeRole(
  employeeCode: string | null | undefined,
): StudioAccessRole | null {
  if (!employeeCode || !isValidEmployeeCode(employeeCode)) return null;
  if (isAdminEmployeeCode(employeeCode)) return "admin";
  return "user";
}

export function getUserAuthCodeFromRequest(request: Request): string | null {
  const raw = request.headers.get(STUDIO_USER_AUTH_HEADER)?.trim();
  return raw || null;
}

export function getEmployeeCodeFromRequest(request: Request): string | null {
  const raw = request.headers.get(STUDIO_EMPLOYEE_CODE_HEADER)?.trim();
  if (!raw || !isValidEmployeeCode(raw)) return null;
  return raw;
}

/** @deprecated use getEmployeeCodeFromRequest */
export function getAccessCodeFromRequest(request: Request): string | null {
  return getEmployeeCodeFromRequest(request);
}

export type ResolvedStudioAuth = {
  employeeCode: string;
  role: StudioAccessRole;
};

export function resolveStudioAuthFromRequest(
  request: Request,
): ResolvedStudioAuth | null {
  const userAuth = getUserAuthCodeFromRequest(request);
  if (!userAuth || !isValidUserAuthCode(userAuth)) return null;

  const employeeCode = getEmployeeCodeFromRequest(request);
  const role = resolveEmployeeRole(employeeCode);
  if (!employeeCode || !role) return null;

  return { employeeCode, role };
}

export function canManageSession(
  manifest: SessionManifest,
  employeeCode: string | null | undefined,
): boolean {
  const role = resolveEmployeeRole(employeeCode);
  if (role === "admin") return true;
  if (!employeeCode || !manifest.ownerCodeHash) return false;
  return hashEmployeeCode(employeeCode) === manifest.ownerCodeHash;
}