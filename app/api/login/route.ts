import type { NextRequest } from "next/server";
import { verifyRecaptcha } from "@/lib/recaptcha";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Platform = "android" | "ios";

type LoginBody = {
  email?: string;
  password?: string;
  token?: string;
  platform?: Platform;
};

const badRequest = (message: string) =>
  Response.json({ ok: false, error: message }, { status: 400 });

export async function POST(request: NextRequest) {
  let body: LoginBody;
  try {
    body = await request.json();
  } catch {
    return badRequest("Invalid JSON body");
  }

  const { email, token, platform } = body;

  if (!token || typeof token !== "string") {
    return badRequest("Missing or invalid token");
  }

  if (platform !== "android" && platform !== "ios") {
    return badRequest("platform must be 'android' or 'ios'");
  }

  const verification = await verifyRecaptcha(token, platform);

  if (!verification.success) {
    return Response.json(
      {
        ok: false,
        error: "reCAPTCHA verification failed",
        reasons: verification.reasons ?? [],
        platformMismatch: verification.platformMismatch ?? false,
        score: verification.score,
      },
      { status: 401 }
    );
  }

  console.log("Demo login accepted", {
    email,
    platform,
    score: verification.score,
  });

  return Response.json({
    ok: true,
    message: "Login accepted (demo only)",
  });
}
