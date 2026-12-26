import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/server/auth";
import {
  getEffectiveWebhookUrl,
  isValidAppsScriptUrl,
  pullStateFromGoogleSheet,
  pushStateToGoogleSheet,
  readServerStore,
  writeServerStore,
} from "@/lib/server/store";

export async function POST(req: NextRequest) {
  const auth = requireAdmin(req);
  if ("error" in auth) return auth.error;

  try {
    const body = (await req.json()) as {
      webhookUrl?: string;
      sheetUrl?: string;
      action?: "push" | "pull" | "saveConfig" | "disconnect";
      data?: unknown;
    };

    const state = await readServerStore();
    const action = body.action || "push";

    if (action === "disconnect") {
      state.webhookUrl = "";
      state.sheetUrl = "";
      state.lastSyncedAt = null;
      await writeServerStore(state);
      return NextResponse.json({ ok: true });
    }

    const incomingUrl = (body.webhookUrl || "").trim();
    if (action === "saveConfig") {
      if (incomingUrl && !isValidAppsScriptUrl(incomingUrl)) {
        return NextResponse.json(
          {
            ok: false,
            error: "Please enter a valid Google Apps Script Web App URL ending in /exec.",
          },
          { status: 400 }
        );
      }
      state.webhookUrl = incomingUrl;
      if (typeof body.sheetUrl === "string") {
        state.sheetUrl = body.sheetUrl.trim();
      }
      await writeServerStore(state);
      return NextResponse.json({
        ok: true,
        webhookUrl: state.webhookUrl,
        sheetUrl: state.sheetUrl,
      });
    }

    const targetUrl = incomingUrl || getEffectiveWebhookUrl(state);
    if (!targetUrl || !isValidAppsScriptUrl(targetUrl)) {
      return NextResponse.json(
        {
          ok: false,
          error: "Please enter a valid Google Apps Script Web App URL ending in /exec.",
        },
        { status: 400 }
      );
    }

    // Persist webhook URL server-side so ANY customer order automatically appends to Google Sheet
    state.webhookUrl = targetUrl;
    if (typeof body.sheetUrl === "string" && body.sheetUrl.trim()) {
      state.sheetUrl = body.sheetUrl.trim();
    }

    if (action === "pull") {
      const pulled = await pullStateFromGoogleSheet(targetUrl);
      if (!pulled.ok || !pulled.data) {
        return NextResponse.json(
          { ok: false, error: pulled.error || "Could not read Google Sheet." },
          { status: 502 }
        );
      }
      state.db = pulled.data;
      if (pulled.adminEmails && pulled.adminEmails.length > 0) {
        state.adminEmails = Array.from(new Set([...state.adminEmails, ...pulled.adminEmails]));
      }
      state.lastSyncedAt = pulled.updatedAt || new Date().toISOString();
      if (pulled.sheetUrl) state.sheetUrl = pulled.sheetUrl;
      await writeServerStore(state);
      return NextResponse.json({
        ok: true,
        data: state.db,
        adminEmails: state.adminEmails,
        sheetUrl: state.sheetUrl,
        updatedAt: state.lastSyncedAt,
      });
    }

    // Push action
    if (body.data && typeof body.data === "object") {
      const incoming = body.data as Partial<typeof state.db>;
      state.db = {
        milkLogs: Array.isArray(incoming.milkLogs) ? incoming.milkLogs : state.db.milkLogs,
        customerLedger: Array.isArray(incoming.customerLedger)
          ? incoming.customerLedger
          : state.db.customerLedger,
        milkmanLedger: Array.isArray(incoming.milkmanLedger)
          ? incoming.milkmanLedger
          : state.db.milkmanLedger,
        expenses: Array.isArray(incoming.expenses) ? incoming.expenses : state.db.expenses,
        livestock: Array.isArray(incoming.livestock) ? incoming.livestock : state.db.livestock,
        inventory: Array.isArray(incoming.inventory) ? incoming.inventory : state.db.inventory,
      };
    }

    const pushed = await pushStateToGoogleSheet(targetUrl, state);
    if (!pushed.ok) {
      await writeServerStore(state);
      return NextResponse.json(
        { ok: false, error: pushed.error || "Push failed." },
        { status: 502 }
      );
    }

    state.lastSyncedAt = pushed.updatedAt || new Date().toISOString();
    if (pushed.sheetUrl) state.sheetUrl = pushed.sheetUrl;
    await writeServerStore(state);

    return NextResponse.json({
      ok: true,
      sheetUrl: state.sheetUrl,
      updatedAt: state.lastSyncedAt,
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Server proxy error connecting to Google Sheet.",
      },
      { status: 500 }
    );
  }
}
