import { NextRequest, NextResponse } from "next/server";
import type { FarmDatabase } from "@/types/farm";
import { requireAdmin } from "@/lib/server/auth";
import {
  getEffectiveWebhookUrl,
  pullStateFromGoogleSheet,
  pushStateToGoogleSheet,
  readServerStore,
  writeServerStore,
} from "@/lib/server/store";

export async function GET(req: NextRequest) {
  const auth = requireAdmin(req);
  if ("error" in auth) return auth.error;

  const state = await readServerStore();
  const webhookUrl = getEffectiveWebhookUrl(state);
  const refresh = req.nextUrl.searchParams.get("refresh") === "1";

  if (refresh && webhookUrl) {
    const pulled = await pullStateFromGoogleSheet(webhookUrl);
    if (pulled.ok && pulled.data) {
      state.db = pulled.data;
      if (pulled.adminEmails && pulled.adminEmails.length > 0) {
        state.adminEmails = Array.from(new Set([...state.adminEmails, ...pulled.adminEmails]));
      }
      state.lastSyncedAt = pulled.updatedAt || new Date().toISOString();
      if (pulled.sheetUrl) state.sheetUrl = pulled.sheetUrl;
      await writeServerStore(state);
    }
  }

  return NextResponse.json({
    ok: true,
    db: state.db,
    adminEmails: state.adminEmails,
    webhookUrl: state.webhookUrl,
    sheetUrl: state.sheetUrl,
    lastSyncedAt: state.lastSyncedAt,
    updatedAt: state.updatedAt,
  });
}

export async function PUT(req: NextRequest) {
  const auth = requireAdmin(req);
  if ("error" in auth) return auth.error;

  try {
    const body = (await req.json()) as {
      db?: Partial<FarmDatabase>;
      pushToSheet?: boolean;
    };
    if (!body.db || typeof body.db !== "object") {
      return NextResponse.json(
        { ok: false, error: "Invalid database payload." },
        { status: 400 }
      );
    }

    const state = await readServerStore();
    state.db = {
      milkLogs: Array.isArray(body.db.milkLogs) ? body.db.milkLogs : [],
      customerLedger: Array.isArray(body.db.customerLedger) ? body.db.customerLedger : [],
      milkmanLedger: Array.isArray(body.db.milkmanLedger) ? body.db.milkmanLedger : [],
      expenses: Array.isArray(body.db.expenses) ? body.db.expenses : [],
      livestock: Array.isArray(body.db.livestock) ? body.db.livestock : state.db.livestock,
      inventory: Array.isArray(body.db.inventory) ? body.db.inventory : state.db.inventory,
    };
    await writeServerStore(state);

    let sheetSynced = false;
    let sheetError: string | undefined;
    const webhookUrl = getEffectiveWebhookUrl(state);
    if (body.pushToSheet !== false && webhookUrl) {
      const res = await pushStateToGoogleSheet(webhookUrl, state);
      if (res.ok) {
        sheetSynced = true;
        state.lastSyncedAt = res.updatedAt || new Date().toISOString();
        if (res.sheetUrl) state.sheetUrl = res.sheetUrl;
        await writeServerStore(state);
      } else {
        sheetError = res.error;
      }
    }

    return NextResponse.json({
      ok: true,
      db: state.db,
      sheetSynced,
      lastSyncedAt: state.lastSyncedAt,
      sheetUrl: state.sheetUrl,
      ...(sheetError ? { sheetError } : {}),
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Failed to save database." },
      { status: 500 }
    );
  }
}
