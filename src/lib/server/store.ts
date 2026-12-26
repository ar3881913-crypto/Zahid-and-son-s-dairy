import fs from "fs/promises";
import path from "path";
import type { CustomerRecord, FarmDatabase } from "@/types/farm";
import {
  DEFAULT_ADMIN_EMAILS,
  DEFAULT_ADMIN_PIN,
  defaultDatabase,
} from "@/lib/data";
import { sha256Hex } from "@/lib/server/auth";

export interface ServerStoreState {
  db: FarmDatabase;
  adminEmails: string[];
  adminPinHash: string;
  webhookUrl: string;
  sheetUrl: string;
  lastSyncedAt: string | null;
  updatedAt: string;
}

const DATA_DIR = path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "farm-store.json");

function normalizeEmails(emails: unknown): string[] {
  const base = DEFAULT_ADMIN_EMAILS.map((e) => e.trim().toLowerCase());
  const set = new Set<string>(base);
  if (Array.isArray(emails)) {
    for (const item of emails) {
      if (typeof item === "string") {
        const clean = item.trim().toLowerCase();
        if (clean && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
          set.add(clean);
        }
      }
    }
  }
  return Array.from(set);
}

function normalizeDb(raw: Partial<FarmDatabase> | undefined): FarmDatabase {
  const src = raw || {};
  return {
    milkLogs: Array.isArray(src.milkLogs) ? src.milkLogs : [],
    customerLedger: Array.isArray(src.customerLedger) ? src.customerLedger : [],
    milkmanLedger: Array.isArray(src.milkmanLedger) ? src.milkmanLedger : [],
    expenses: Array.isArray(src.expenses) ? src.expenses : [],
    livestock:
      Array.isArray(src.livestock) && src.livestock.length > 0
        ? src.livestock
        : JSON.parse(JSON.stringify(defaultDatabase.livestock)),
    inventory:
      Array.isArray(src.inventory) && src.inventory.length > 0
        ? src.inventory
        : JSON.parse(JSON.stringify(defaultDatabase.inventory)),
  };
}

function createInitialState(): ServerStoreState {
  return {
    db: normalizeDb(defaultDatabase),
    adminEmails: normalizeEmails([]),
    adminPinHash: sha256Hex(process.env.ADMIN_PIN || DEFAULT_ADMIN_PIN),
    webhookUrl: (process.env.GOOGLE_SHEET_WEBHOOK_URL || "").trim(),
    sheetUrl: (process.env.GOOGLE_SHEET_URL || "").trim(),
    lastSyncedAt: null,
    updatedAt: new Date().toISOString(),
  };
}

export function isValidAppsScriptUrl(url: string): boolean {
  const trimmed = url.trim().replace(/\/+$/, "");
  return /^https:\/\/script\.google\.com\/(?:a\/macros\/[^/]+\/|macros\/(?:u\/\d+\/)?)s\/[^/]+\/exec(?:\?.*)?$/i.test(
    trimmed
  );
}

export function getEffectiveWebhookUrl(state: ServerStoreState): string {
  const envUrl = (process.env.GOOGLE_SHEET_WEBHOOK_URL || "").trim();
  if (envUrl && isValidAppsScriptUrl(envUrl)) return envUrl;
  return state.webhookUrl && isValidAppsScriptUrl(state.webhookUrl)
    ? state.webhookUrl.trim()
    : "";
}

export async function readServerStore(): Promise<ServerStoreState> {
  try {
    const raw = await fs.readFile(STORE_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<ServerStoreState>;
    const envWebhook = (process.env.GOOGLE_SHEET_WEBHOOK_URL || "").trim();
    const envSheet = (process.env.GOOGLE_SHEET_URL || "").trim();
    return {
      db: normalizeDb(parsed.db),
      adminEmails: normalizeEmails(parsed.adminEmails),
      adminPinHash:
        typeof parsed.adminPinHash === "string" && parsed.adminPinHash.length >= 32
          ? parsed.adminPinHash
          : sha256Hex(process.env.ADMIN_PIN || DEFAULT_ADMIN_PIN),
      webhookUrl: envWebhook || (typeof parsed.webhookUrl === "string" ? parsed.webhookUrl : ""),
      sheetUrl: envSheet || (typeof parsed.sheetUrl === "string" ? parsed.sheetUrl : ""),
      lastSyncedAt: typeof parsed.lastSyncedAt === "string" ? parsed.lastSyncedAt : null,
      updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : new Date().toISOString(),
    };
  } catch {
    const init = createInitialState();
    await writeServerStore(init);
    return init;
  }
}

export async function writeServerStore(state: ServerStoreState): Promise<void> {
  state.updatedAt = new Date().toISOString();
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const tmpPath = `${STORE_PATH}.${process.pid}.tmp`;
    await fs.writeFile(tmpPath, JSON.stringify(state, null, 2), "utf8");
    await fs.rename(tmpPath, STORE_PATH);
  } catch {
    // Ignore read-only filesystem errors (e.g. serverless deployments where Google Sheets is primary)
  }
}

export function parseGasError(status: number, text: string): string {
  const lower = text.toLowerCase();
  if (
    lower.includes("accounts.google.com") ||
    lower.includes("servicelogin") ||
    lower.includes("sign in")
  ) {
    return "Google login page returned — in Apps Script Deploy settings, set 'Who has access' to 'Anyone' and redeploy a New version.";
  }
  if (lower.includes("script function not found")) {
    return "Apps Script function missing (doGet / doPost). Paste the latest Code.gs and deploy a New version.";
  }
  if (status === 404) {
    return "Apps Script URL returned 404. Double-check the full Web App URL ending in /exec.";
  }
  if (status >= 400) {
    return `Google Sheet returned HTTP ${status}. Check deployment ('Execute as: Me', 'Who has access: Anyone').`;
  }
  return "Unexpected response from Google Sheet. Check that Code.gs is saved and deployed with 'Anyone' access.";
}

export async function pushStateToGoogleSheet(
  webhookUrl: string,
  state: Pick<ServerStoreState, "db" | "adminEmails">
): Promise<{ ok: boolean; updatedAt?: string; sheetUrl?: string; error?: string }> {
  const url = webhookUrl.trim();
  if (!isValidAppsScriptUrl(url)) {
    return { ok: false, error: "Invalid Google Apps Script Web App URL (must end in /exec)." };
  }
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        action: "push",
        data: state.db,
        adminEmails: state.adminEmails,
      }),
      redirect: "follow",
      cache: "no-store",
    });
    const text = await res.text();
    let json: Record<string, unknown> | null = null;
    try {
      json = JSON.parse(text) as Record<string, unknown>;
    } catch {
      return { ok: false, error: parseGasError(res.status, text) };
    }
    if (!json.ok) {
      return { ok: false, error: String(json.error || "Google Sheet rejected sync.") };
    }
    return {
      ok: true,
      updatedAt: typeof json.updatedAt === "string" ? json.updatedAt : new Date().toISOString(),
      sheetUrl: typeof json.sheetUrl === "string" ? json.sheetUrl : undefined,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Network error connecting to Google Sheet.",
    };
  }
}

export async function appendOrderToGoogleSheet(
  webhookUrl: string,
  order: CustomerRecord
): Promise<{ ok: boolean; updatedAt?: string; sheetUrl?: string; error?: string }> {
  const url = webhookUrl.trim();
  if (!isValidAppsScriptUrl(url)) {
    return { ok: false, error: "Invalid Google Apps Script Web App URL." };
  }
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        action: "appendOrder",
        order,
      }),
      redirect: "follow",
      cache: "no-store",
    });
    const text = await res.text();
    let json: Record<string, unknown> | null = null;
    try {
      json = JSON.parse(text) as Record<string, unknown>;
    } catch {
      return { ok: false, error: parseGasError(res.status, text) };
    }
    if (!json.ok) {
      return { ok: false, error: String(json.error || "Google Sheet rejected order.") };
    }
    return {
      ok: true,
      updatedAt: typeof json.updatedAt === "string" ? json.updatedAt : new Date().toISOString(),
      sheetUrl: typeof json.sheetUrl === "string" ? json.sheetUrl : undefined,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Network error appending order to Google Sheet.",
    };
  }
}

export async function pullStateFromGoogleSheet(
  webhookUrl: string
): Promise<{
  ok: boolean;
  data?: FarmDatabase;
  adminEmails?: string[];
  updatedAt?: string;
  sheetUrl?: string;
  error?: string;
}> {
  const url = webhookUrl.trim();
  if (!isValidAppsScriptUrl(url)) {
    return { ok: false, error: "Invalid Google Apps Script Web App URL (must end in /exec)." };
  }
  try {
    const sep = url.includes("?") ? "&" : "?";
    const res = await fetch(`${url}${sep}t=${Date.now()}`, {
      method: "GET",
      redirect: "follow",
      cache: "no-store",
    });
    const text = await res.text();
    let json: Record<string, unknown> | null = null;
    try {
      json = JSON.parse(text) as Record<string, unknown>;
    } catch {
      return { ok: false, error: parseGasError(res.status, text) };
    }
    if (!json.ok || !json.data) {
      return { ok: false, error: String(json.error || "Could not read Google Sheet data.") };
    }
    return {
      ok: true,
      data: normalizeDb(json.data as Partial<FarmDatabase>),
      adminEmails: Array.isArray(json.adminEmails)
        ? normalizeEmails(json.adminEmails)
        : undefined,
      updatedAt: typeof json.updatedAt === "string" ? json.updatedAt : new Date().toISOString(),
      sheetUrl: typeof json.sheetUrl === "string" ? json.sheetUrl : undefined,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Network error pulling from Google Sheet.",
    };
  }
}
