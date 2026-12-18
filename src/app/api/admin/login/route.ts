import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  createAdminSessionToken,
  isAdminConfigured,
  verifyAdminPassword,
} from "@/lib/adminAuth";

export async function POST(request: Request) {
  if (!isAdminConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        configured: false,
        message:
          "ADMIN_PASSWORD is not configured in environment variables yet. Add ADMIN_PASSWORD to .env.local to unlock owner access.",
      },
      { status: 503 }
    );
  }

  let body: { password?: string };
  try {
    body = (await request.json()) as { password?: string };
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid JSON." }, { status: 400 });
  }

  const candidate = typeof body.password === "string" ? body.password : "";
  if (!verifyAdminPassword(candidate)) {
    return NextResponse.json(
      { ok: false, message: "Incorrect owner passcode." },
      { status: 401 }
    );
  }

  const token = createAdminSessionToken();
  if (!token) {
    return NextResponse.json(
      { ok: false, message: "Could not create session." },
      { status: 500 }
    );
  }

  const isHttps =
    new URL(request.url).protocol === "https:" ||
    request.headers.get("x-forwarded-proto") === "https";

  const response = NextResponse.json({ ok: true });
  // Session-only cookie (no maxAge) — cleared when browser closes, and /admin locks on every fresh entry
  response.cookies.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
  });
  return response;
}
