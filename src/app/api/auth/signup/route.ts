import "server-only";
import { type NextRequest, NextResponse } from "next/server";
import { normalizeBackendUrl } from "@/shared/lib/backend-url";
import { signupSchema } from "../_utils";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = signupSchema.parse(body);

    // 1. Create user in backend (data layer)
    const { ok, status, data } = await (async () => {
      const backendUrl = process.env.API_URL?.trim();
      if (!backendUrl) {
        return { ok: false, status: 503, data: { message: "Backend not configured" } };
      }
      const url = new URL(`${normalizeBackendUrl(backendUrl)}/api/auth/signup`);
      const response = await fetch(url.toString(), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        signal: AbortSignal.timeout(15_000),
      });
      return { ok: response.ok, status: response.status, data: await response.json() };
    })();

    if (!ok) {
      return NextResponse.json(
        { status: false, message: (data as { message?: string }).message || "Failed to create account" },
        { status },
      );
    }

    // The backend owns this flow end-to-end: it creates the user AND sends
    // the verification email with the tokenized link (the token must never
    // travel through an API response — possession of the emailed link is the
    // auth factor). This route is only a same-origin proxy; sending a second
    // email here previously produced a duplicate whose verify link had no
    // `?token=`.
    return NextResponse.json({
      status: true,
      message: "Account created. Please check your email to verify.",
    });
  } catch (error) {
    if (error instanceof Error && error.message.includes("ZodError")) {
      return NextResponse.json(
        { status: false, message: "Validation failed" },
        { status: 400 },
      );
    }
    console.error("[Auth Email] Signup error:", error);
    return NextResponse.json(
      { status: false, message: "An unexpected error occurred" },
      { status: 500 },
    );
  }
}
