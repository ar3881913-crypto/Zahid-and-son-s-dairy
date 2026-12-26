import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/server/auth";
import { getEffectiveWebhookUrl, readServerStore } from "@/lib/server/store";

export async function GET(req: NextRequest) {
  const session = getAdminSession(req);
  if (!session) {
    return NextResponse.json({ authenticated: false });
  }
  const state = await readServerStore();
  if (!state.adminEmails.includes(session.email.toLowerCase())) {
    return NextResponse.json({ authenticated: false });
  }
  const webhookUrl = getEffectiveWebhookUrl(state);
  return NextResponse.json({
    authenticated: true,
    email: session.email,
    webhookUrl: state.webhookUrl,
    sheetUrl: state.sheetUrl,
    sheetConfigured: Boolean(webhookUrl),
    lastSyncedAt: state.lastSyncedAt,
  });
}
