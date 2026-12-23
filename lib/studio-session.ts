import {
  STUDIO_DEVICE_ID_HEADER,
  STUDIO_USER_AUTH_HEADER,
  isValidDeviceId,
} from "@/lib/auth/studio-access";

export type StudioSession = {
  userAuthCode: string;
  deviceId: string;
  role: "user" | "admin";
  verifiedAt: string;
};

const SESSION_STORAGE_KEY = "spotlight-red-carpet-studio-session";
const DEVICE_ID_STORAGE_KEY = "spotlight-studio-device-id";

export function getOrCreateDeviceId(): string {
  if (typeof window === "undefined") {
    throw new Error("Device id is only available in the browser.");
  }
  const existing = window.localStorage.getItem(DEVICE_ID_STORAGE_KEY);
  if (existing && isValidDeviceId(existing)) return existing;
  const id = crypto.randomUUID();
  window.localStorage.setItem(DEVICE_ID_STORAGE_KEY, id);
  return id;
}

export function loadStudioSession(): StudioSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StudioSession;
    if (
      !parsed?.userAuthCode ||
      !parsed?.deviceId ||
      !isValidDeviceId(parsed.deviceId) ||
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
  window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  window.localStorage.setItem(DEVICE_ID_STORAGE_KEY, session.deviceId);
}

export function clearStudioSession(): void {
  window.localStorage.removeItem(SESSION_STORAGE_KEY);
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
  if (session?.deviceId) {
    headers.set(STUDIO_DEVICE_ID_HEADER, session.deviceId);
  }
  return fetch(input, { ...init, headers });
}