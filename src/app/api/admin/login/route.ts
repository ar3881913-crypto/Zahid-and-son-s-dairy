import { NextRequest, NextResponse } from "next/server";
import {
  safeEqual,
  setAdminSessionCookie,
  sha256Hex,
} from "@/lib/server/auth";
import {
  getEffectiveWebhookUrl,
  pullStateFromGoogleSheet,
  readServerStore,
  writeServerStore,
} from "@/lib/server/store";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { email?: string; pin?: string };
    const email = String(body.email || "").trim().toLowerCase();
    const pin = String(body.pin || "").trim();

    if (!email || !pin) {
      return NextResponse.json(
        { ok: false, error: "Please enter both Admin Email and PIN." },
        { status: 400 }
      );
    }

    const state = await readServerStore();

    // If Google Sheet is linked, refresh allowed admin emails from the Sheet
    const webhookUrl = getEffectiveWebhookUrl(state);
    if (webhookUrl && !state.adminEmails.includes(email)) {
      const pulled = await pullStateFromGoogleSheet(webhookUrl);
      if (pulled.ok && Array.isArray(pulled.adminEmails)) {
        const merged = Array.from(new Set([...state.adminEmails, ...pulled.adminEmails]));
        if (merged.length !== state.adminEmails.length) {
          state.adminEmails = merged;
          await writeServerStore(state);
        }
      }
    }

    if (!state.adminEmails.includes(email)) {
      return NextResponse.json(
        { ok: false, error: "This email is not authorized to access the Admin Dashboard." },
        { status: 401 }
      );
    }

    const enteredHash = sha256Hex(pin);
    if (!safeEqual(enteredHash, state.adminPinHash)) {
      return NextResponse.json(
        { ok: false, error: "Incorrect Admin PIN." },
        { status: 401 }
      );
    }

    const res = NextResponse.json({
      ok: true,
      email,
      sheetConfigured: Boolean(webhookUrl),
      sheetUrl: state.sheetUrl,
    });
    setAdminSessionCookie(res, email);
    return res;
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Login failed." },
      { status: 500 }
    );
  }
}
