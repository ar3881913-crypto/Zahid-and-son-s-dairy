import type { FarmDatabase } from "@/types/farm";

export const GSHEET_CONFIG_KEY = "zahid_farm_gsheet_config_v1";

export type SheetSyncStatus = "idle" | "syncing" | "synced" | "error";

export interface SheetSyncConfig {
  webhookUrl: string;
  sheetUrl: string;
  autoSync: boolean;
  lastSyncedAt: string | null;
}

export const DEFAULT_SHEET_CONFIG: SheetSyncConfig = {
  webhookUrl: "",
  sheetUrl: "",
  autoSync: true,
  lastSyncedAt: null,
};

export const GOOGLE_APPS_SCRIPT_CODE = `var TAB_SCHEMAS = {
  "Milk Logs": {
    key: "milkLogs",
    headers: ["id", "date", "morning", "evening", "total", "incharge", "remarks"]
  },
  "Customer Ledger": {
    key: "customerLedger",
    headers: ["id", "name", "phone", "month", "liters", "rate", "totalBill", "paid", "balance", "status"]
  },
  "Wholesale": {
    key: "milkmanLedger",
    headers: ["id", "date", "name", "liters", "rate", "totalCost", "paid", "balance", "remarks"]
  },
  "Expenses": {
    key: "expenses",
    headers: ["id", "date", "category", "amount", "paidBy", "desc"]
  },
  "Livestock": {
    key: "livestock",
    headers: ["id", "tag", "breed", "category", "yield", "health", "image"]
  },
  "Inventory": {
    key: "inventory",
    headers: ["id", "name", "unit", "current", "min", "badge"]
  }
};

var EMAIL_TAB = "Admin Emails";
var EMAIL_HEADERS = ["email", "role", "addedAt"];

function getOrCreateSheet(ss, name, headers) {
  var sh = ss.getSheetByName(name) || ss.insertSheet(name);
  if (sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, headers.length).setValues([headers]);
    sh.getRange(1, 1, 1, headers.length).setBackground("#064e3b").setFontColor("#ffffff").setFontWeight("bold");
    sh.setFrozenRows(1);
  }
  return sh;
}

function setupSheets() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  Object.keys(TAB_SCHEMAS).forEach(function(tab) {
    getOrCreateSheet(ss, tab, TAB_SCHEMAS[tab].headers);
  });
  getOrCreateSheet(ss, EMAIL_TAB, EMAIL_HEADERS);
}

function jsonOut(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function readAdminEmails(ss) {
  var sh = getOrCreateSheet(ss, EMAIL_TAB, EMAIL_HEADERS);
  var lastRow = sh.getLastRow();
  var emails = [];
  if (lastRow > 1) {
    sh.getRange(2, 1, lastRow - 1, 1).getValues().forEach(function(r) {
      var em = String(r[0] || "").trim().toLowerCase();
      if (em && em.indexOf("@") !== -1) emails.push(em);
    });
  }
  return emails;
}

function writeAdminEmails(ss, emails) {
  var sh = getOrCreateSheet(ss, EMAIL_TAB, EMAIL_HEADERS);
  sh.clearContents();
  var now = new Date().toISOString().slice(0, 10);
  var rows = [EMAIL_HEADERS];
  (emails || []).forEach(function(em, idx) {
    var clean = String(em || "").trim().toLowerCase();
    if (clean && clean.indexOf("@") !== -1) {
      rows.push([clean, idx === 0 ? "Primary" : "Admin", now]);
    }
  });
  sh.getRange(1, 1, rows.length, EMAIL_HEADERS.length).setValues(rows);
  sh.getRange(1, 1, 1, EMAIL_HEADERS.length).setBackground("#064e3b").setFontColor("#ffffff").setFontWeight("bold");
  sh.setFrozenRows(1);
}

function doGet() {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var data = {};
    Object.keys(TAB_SCHEMAS).forEach(function(tab) {
      var schema = TAB_SCHEMAS[tab];
      var sh = getOrCreateSheet(ss, tab, schema.headers);
      var lastRow = sh.getLastRow();
      var rows = [];
      if (lastRow > 1) {
        sh.getRange(2, 1, lastRow - 1, schema.headers.length).getValues().forEach(function(row) {
          if (row.every(function(c) { return c === "" || c === null; })) return;
          var obj = {};
          schema.headers.forEach(function(h, idx) {
            var val = row[idx];
            if (val instanceof Date) {
              var tz = ss.getSpreadsheetTimeZone() || "Asia/Karachi";
              val = h === "month" ? Utilities.formatDate(val, tz, "yyyy-MM") : Utilities.formatDate(val, tz, "yyyy-MM-dd");
            }
            if (["id","morning","evening","total","liters","rate","totalBill","totalCost","paid","balance","amount","yield","current","min"].indexOf(h) !== -1) {
              var num = Number(val);
              val = isNaN(num) ? 0 : num;
            }
            obj[h] = val === undefined || val === null ? "" : val;
          });
          rows.push(obj);
        });
      }
      data[schema.key] = rows;
    });
    return jsonOut({ ok: true, action: "pull", sheetUrl: ss.getUrl(), updatedAt: new Date().toISOString(), data: data, adminEmails: readAdminEmails(ss) });
  } catch (err) {
    return jsonOut({ ok: false, error: String(err) });
  }
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var payload = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    if (payload.action === "appendOrder" && payload.order) {
      var ord = payload.order;
      var cSchema = TAB_SCHEMAS["Customer Ledger"];
      var cSh = getOrCreateSheet(ss, "Customer Ledger", cSchema.headers);
      var newRow = cSchema.headers.map(function(h) { return ord[h] !== undefined && ord[h] !== null ? ord[h] : ""; });
      cSh.insertRowAfter(1);
      cSh.getRange(2, 1, 1, newRow.length).setValues([newRow]);
      return jsonOut({ ok: true, action: "appendOrder", sheetUrl: ss.getUrl(), updatedAt: new Date().toISOString() });
    }
    var db = payload.data || payload;
    Object.keys(TAB_SCHEMAS).forEach(function(tab) {
      var schema = TAB_SCHEMAS[tab];
      var sh = getOrCreateSheet(ss, tab, schema.headers);
      var records = Array.isArray(db[schema.key]) ? db[schema.key] : [];
      sh.clearContents();
      var output = [schema.headers];
      records.forEach(function(rec) {
        output.push(schema.headers.map(function(h) { return rec && rec[h] !== undefined && rec[h] !== null ? rec[h] : ""; }));
      });
      sh.getRange(1, 1, output.length, schema.headers.length).setValues(output);
      sh.getRange(1, 1, 1, schema.headers.length).setBackground("#064e3b").setFontColor("#ffffff").setFontWeight("bold");
      sh.setFrozenRows(1);
    });
    if (Array.isArray(payload.adminEmails)) writeAdminEmails(ss, payload.adminEmails);
    return jsonOut({ ok: true, action: "push", sheetUrl: ss.getUrl(), updatedAt: new Date().toISOString() });
  } catch (err) {
    return jsonOut({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}`;

export function loadSheetConfig(): SheetSyncConfig {
  try {
    const raw = window.localStorage.getItem(GSHEET_CONFIG_KEY);
    if (!raw) return DEFAULT_SHEET_CONFIG;
    const parsed = JSON.parse(raw) as Partial<SheetSyncConfig>;
    return {
      webhookUrl: typeof parsed.webhookUrl === "string" ? parsed.webhookUrl : "",
      sheetUrl: typeof parsed.sheetUrl === "string" ? parsed.sheetUrl : "",
      autoSync: parsed.autoSync !== false,
      lastSyncedAt: typeof parsed.lastSyncedAt === "string" ? parsed.lastSyncedAt : null,
    };
  } catch {
    return DEFAULT_SHEET_CONFIG;
  }
}

export function saveSheetConfig(config: SheetSyncConfig): void {
  try {
    window.localStorage.setItem(GSHEET_CONFIG_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage quota errors
  }
}

export function isValidAppsScriptUrl(url: string): boolean {
  const trimmed = url.trim().replace(/\/+$/, "");
  return /^https:\/\/script\.google\.com\/(?:a\/macros\/[^/]+\/|macros\/(?:u\/\d+\/)?)s\/[^/]+\/exec(?:\?.*)?$/i.test(
    trimmed
  );
}

interface SyncResponse {
  ok?: boolean;
  error?: string;
  sheetUrl?: string;
  updatedAt?: string;
  data?: Partial<FarmDatabase>;
  adminEmails?: string[];
}

export async function pushToGoogleSheet(
  webhookUrl: string,
  db: FarmDatabase,
  sheetUrl?: string
): Promise<{ ok: boolean; status?: number; updatedAt?: string; sheetUrl?: string; error?: string }> {
  const url = webhookUrl.trim();
  if (url && !isValidAppsScriptUrl(url)) {
    return {
      ok: false,
      error: "Please enter a valid Google Apps Script Web App URL ending in /exec.",
    };
  }
  try {
    const res = await fetch("/api/sheets-sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        webhookUrl: url,
        sheetUrl: sheetUrl || "",
        action: "push",
        data: db,
      }),
    });
    const json = (await res.json()) as SyncResponse;
    if (!res.ok || !json.ok) {
      return {
        ok: false,
        status: res.status,
        error: json.error || "Google Sheet rejected the sync request.",
      };
    }
    return {
      ok: true,
      status: res.status,
      updatedAt: json.updatedAt || new Date().toISOString(),
      sheetUrl: json.sheetUrl,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Network error while pushing to Google Sheet.",
    };
  }
}

export async function pullFromGoogleSheet(
  webhookUrl: string,
  sheetUrl?: string
): Promise<{
  ok: boolean;
  status?: number;
  data?: Partial<FarmDatabase>;
  adminEmails?: string[];
  updatedAt?: string;
  sheetUrl?: string;
  error?: string;
}> {
  const url = webhookUrl.trim();
  if (url && !isValidAppsScriptUrl(url)) {
    return {
      ok: false,
      error: "Please enter a valid Google Apps Script Web App URL ending in /exec.",
    };
  }
  try {
    const res = await fetch("/api/sheets-sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        webhookUrl: url,
        sheetUrl: sheetUrl || "",
        action: "pull",
      }),
      cache: "no-store",
    });
    const json = (await res.json()) as SyncResponse;
    if (!res.ok || !json.ok || !json.data) {
      return {
        ok: false,
        status: res.status,
        error: json.error || "Could not read data from Google Sheet.",
      };
    }
    return {
      ok: true,
      status: res.status,
      data: json.data,
      adminEmails: json.adminEmails,
      updatedAt: json.updatedAt || new Date().toISOString(),
      sheetUrl: json.sheetUrl,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Network error while pulling from Google Sheet.",
    };
  }
}
