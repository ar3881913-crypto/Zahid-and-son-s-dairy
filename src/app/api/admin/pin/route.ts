import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, safeEqual, sha256Hex } from "@/lib/server/auth";
import { readServerStore, writeServerStore } from "@/lib/server/store";

export async function POST(req: NextRequest) {
  const auth = requireAdmin(req);
  if ("error" in auth) return auth.error;

  const body = (await req.json()) as { currentPin?: string; newPin?: string };
  const currentPin = String(body.currentPin || "").trim();
  const newPin = String(body.newPin || "").trim();

  if (newPin.length < 4) {
    return NextResponse.json(
      { ok: false, error: "New PIN/password must be at least 4 characters." },
      { status: 400 }
    );
  }

  const state = await readServerStore();
  if (!safeEqual(sha256Hex(currentPin), state.adminPinHash)) {
    return NextResponse.json(
      { ok: false, error: "Current PIN is incorrect." },
      { status: 401 }
    );
  }

  state.adminPinHash = sha256Hex(newPin);
  await writeServerStore(state);
  return NextResponse.json({ ok: true });
}
