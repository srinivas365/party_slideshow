import {
  STUDIO_EMPLOYEE_CODE_HEADER,
  STUDIO_USER_AUTH_HEADER,
} from "@/lib/auth/studio-access";

export type StudioSession = {
  userAuthCode: string;
  employeeCode: string;
  role: "user" | "admin";
  verifiedAt: string;
};

const STORAGE_KEY = "spotlight-red-carpet-studio-session";

export function loadStudioSession(): StudioSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StudioSession;
    if (
      !parsed?.userAuthCode ||
      !parsed?.employeeCode ||
      !/^\d{4}$/.test(parsed.employeeCode) ||
      (parsed.role !== "user" && parsed.role !== "admin")
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveStudioSession(session: StudioSession): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
}

export function clearStudioSession(): void {
  window.localStorage.removeItem(STORAGE_KEY);
}

export function studioAuthHeaders(
  session: StudioSession | null,
): HeadersInit | undefined {
  if (!session?.employeeCode || !session.userAuthCode) return undefined;
  return {
    [STUDIO_USER_AUTH_HEADER]: session.userAuthCode,
    [STUDIO_EMPLOYEE_CODE_HEADER]: session.employeeCode,
  };
}

export async function studioFetch(
  session: StudioSession | null,
  input: RequestInfo | URL,
  init?: RequestInit,
): Promise<Response> {
  const headers = new Headers(init?.headers);
  if (session?.userAuthCode) {
    headers.set(STUDIO_USER_AUTH_HEADER, session.userAuthCode);
  }
  if (session?.employeeCode) {
    headers.set(STUDIO_EMPLOYEE_CODE_HEADER, session.employeeCode);
  }
  return fetch(input, { ...init, headers });
}