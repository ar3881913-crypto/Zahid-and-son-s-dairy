import { NextRequest, NextResponse } from "next/server";
import type { CustomerRecord } from "@/types/farm";
import { getCurrentMonthISO } from "@/lib/format";
import {
  appendOrderToGoogleSheet,
  getEffectiveWebhookUrl,
  pushStateToGoogleSheet,
  readServerStore,
  writeServerStore,
} from "@/lib/server/store";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      name?: string;
      phone?: string;
      address?: string;
      timing?: string;
      liters?: number;
      rate?: number;
      productName?: string;
    };

    const name = String(body.name || "").trim().slice(0, 120);
    const liters = Number(body.liters);
    const rate = Number(body.rate);
    const address = String(body.address || body.phone || "").trim().slice(0, 180);
    const timing = String(body.timing || "").trim().slice(0, 80);

    if (!name || !Number.isFinite(liters) || liters <= 0 || liters > 5000) {
      return NextResponse.json(
        { ok: false, error: "Please enter a valid name and milk quantity." },
        { status: 400 }
      );
    }
    if (!Number.isFinite(rate) || rate <= 0 || rate > 10000) {
      return NextResponse.json(
        { ok: false, error: "Invalid milk rate." },
        { status: 400 }
      );
    }

    const totalBill = Math.round(liters * rate);
    const order: CustomerRecord = {
      id: Date.now(),
      name,
      phone: address ? (timing ? `${address} (${timing})` : address) : "Online Order",
      month: getCurrentMonthISO(),
      liters,
      rate,
      totalBill,
      paid: 0,
      balance: totalBill,
      status: "Unpaid",
    };

    // 1. Save immediately in central server store (visible in /admin on ALL devices!)
    const state = await readServerStore();
    state.db.customerLedger = [order, ...state.db.customerLedger];
    await writeServerStore(state);

    // 2. Automatically append to Google Sheet if webhook URL is configured
    let sheetSynced = false;
    let sheetError: string | undefined;
    const webhookUrl = getEffectiveWebhookUrl(state);
    if (webhookUrl) {
      const appendRes = await appendOrderToGoogleSheet(webhookUrl, order);
      if (appendRes.ok) {
        sheetSynced = true;
        state.lastSyncedAt = appendRes.updatedAt || new Date().toISOString();
        if (appendRes.sheetUrl) state.sheetUrl = appendRes.sheetUrl;
        await writeServerStore(state);
      } else {
        // Fallback: if user still has older Code.gs without appendOrder, push full state
        const pushRes = await pushStateToGoogleSheet(webhookUrl, state);
        if (pushRes.ok) {
          sheetSynced = true;
          state.lastSyncedAt = pushRes.updatedAt || new Date().toISOString();
          if (pushRes.sheetUrl) state.sheetUrl = pushRes.sheetUrl;
          await writeServerStore(state);
        } else {
          sheetError = pushRes.error || appendRes.error;
        }
      }
    }

    return NextResponse.json({
      ok: true,
      order,
      sheetSynced,
      ...(sheetError ? { sheetWarning: sheetError } : {}),
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Could not save order.",
      },
      { status: 500 }
    );
  }
}
