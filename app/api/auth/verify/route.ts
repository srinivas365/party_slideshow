import { NextResponse } from "next/server";
import {
  configuredUserAuthCode,
  isValidEmployeeCode,
  isValidUserAuthCode,
  resolveEmployeeRole,
} from "@/lib/auth/studio-access";

type Body = { userAuthCode?: string; employeeCode?: string };

export async function POST(request: Request) {
  if (!configuredUserAuthCode()) {
    return NextResponse.json(
      { error: "USER_AUTH_CODE is not configured on the server." },
      { status: 503 },
    );
  }

  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const userAuthCode = body.userAuthCode?.trim() ?? "";
  const employeeCode = body.employeeCode?.trim() ?? "";

  if (!isValidUserAuthCode(userAuthCode)) {
    return NextResponse.json(
      { error: "Incorrect studio access code." },
      { status: 401 },
    );
  }

  if (!isValidEmployeeCode(employeeCode)) {
    return NextResponse.json(
      { error: "Enter a valid 4-digit employee code." },
      { status: 400 },
    );
  }

  const role = resolveEmployeeRole(employeeCode);
  if (!role) {
    return NextResponse.json({ error: "Invalid employee code." }, { status: 400 });
  }

  return NextResponse.json({ ok: true, role });
}