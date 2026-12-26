import { NextRequest, NextResponse } from "next/server";
import { DEFAULT_ADMIN_EMAILS } from "@/lib/data";
import { requireAdmin } from "@/lib/server/auth";
import {
  getEffectiveWebhookUrl,
  pushStateToGoogleSheet,
  readServerStore,
  writeServerStore,
} from "@/lib/server/store";

export async function GET(req: NextRequest) {
  const auth = requireAdmin(req);
  if ("error" in auth) return auth.error;

  const state = await readServerStore();
  return NextResponse.json({
    ok: true,
    adminEmails: state.adminEmails,
    defaults: DEFAULT_ADMIN_EMAILS.map((e) => e.toLowerCase()),
  });
}

export async function POST(req: NextRequest) {
  const auth = requireAdmin(req);
  if ("error" in auth) return auth.error;

  const body = (await req.json()) as { email?: string };
  const email = String(body.email || "").trim().toLowerCase();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid email address." },
      { status: 400 }
    );
  }

  const state = await readServerStore();
  if (!state.adminEmails.includes(email)) {
    state.adminEmails = [...state.adminEmails, email];
    await writeServerStore(state);
    const webhookUrl = getEffectiveWebhookUrl(state);
    if (webhookUrl) {
      await pushStateToGoogleSheet(webhookUrl, state);
    }
  }

  return NextResponse.json({ ok: true, adminEmails: state.adminEmails });
}

export async function DELETE(req: NextRequest) {
  const auth = requireAdmin(req);
  if ("error" in auth) return auth.error;

  const body = (await req.json()) as { email?: string };
  const email = String(body.email || "").trim().toLowerCase();
  const defaults = DEFAULT_ADMIN_EMAILS.map((e) => e.toLowerCase());

  if (defaults.includes(email)) {
    return NextResponse.json(
      { ok: false, error: "Primary built-in admin email cannot be removed." },
      { status: 400 }
    );
  }

  const state = await readServerStore();
  state.adminEmails = state.adminEmails.filter((e) => e !== email);
  await writeServerStore(state);
  const webhookUrl = getEffectiveWebhookUrl(state);
  if (webhookUrl) {
    await pushStateToGoogleSheet(webhookUrl, state);
  }

  return NextResponse.json({ ok: true, adminEmails: state.adminEmails });
}
