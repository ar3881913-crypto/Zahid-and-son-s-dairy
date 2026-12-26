/**
 * Zahid & Sons Dairy Farm — Google Sheets Two-Way Sync + Auto-Order Script
 *
 * Setup (2 minutes):
 * 1. Open your Google Sheet -> Extensions -> Apps Script
 * 2. Delete any code in Code.gs and paste this entire script
 * 3. Click Deploy -> Manage deployments (or New deployment) -> Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 4. Copy the Web app URL (ending in /exec)
 * 5. Paste into Admin Dashboard -> Settings & Backup -> Google Sheet Sync
 *
 * Security Note:
 * Keep your Google Sheet sharing set to "Restricted" (only add your admin emails
 * under Google Sheet's Share button so NO customer/client can view the sheet directly).
 */

var TAB_SCHEMAS = {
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
    sh.getRange(1, 1, 1, headers.length)
      .setBackground("#064e3b")
      .setFontColor("#ffffff")
      .setFontWeight("bold");
    sh.setFrozenRows(1);
  }
  return sh;
}

function setupSheets() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  Object.keys(TAB_SCHEMAS).forEach(function(tabName) {
    getOrCreateSheet(ss, tabName, TAB_SCHEMAS[tabName].headers);
  });
  getOrCreateSheet(ss, EMAIL_TAB, EMAIL_HEADERS);
}

function jsonOut(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function readAdminEmails(ss) {
  var sh = getOrCreateSheet(ss, EMAIL_TAB, EMAIL_HEADERS);
  var lastRow = sh.getLastRow();
  var emails = [];
  if (lastRow > 1) {
    var vals = sh.getRange(2, 1, lastRow - 1, 1).getValues();
    vals.forEach(function(r) {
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
  sh.getRange(1, 1, 1, EMAIL_HEADERS.length)
    .setBackground("#064e3b")
    .setFontColor("#ffffff")
    .setFontWeight("bold");
  sh.setFrozenRows(1);
}

function doGet() {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var data = {};

    Object.keys(TAB_SCHEMAS).forEach(function(tabName) {
      var schema = TAB_SCHEMAS[tabName];
      var sh = getOrCreateSheet(ss, tabName, schema.headers);
      var lastRow = sh.getLastRow();
      var rows = [];

      if (lastRow > 1) {
        var values = sh.getRange(2, 1, lastRow - 1, schema.headers.length).getValues();
        values.forEach(function(row) {
          if (row.every(function(cell) { return cell === "" || cell === null; })) return;
          var obj = {};
          schema.headers.forEach(function(h, idx) {
            var val = row[idx];
            if (val instanceof Date) {
              var tz = ss.getSpreadsheetTimeZone() || "Asia/Karachi";
              val = h === "month"
                ? Utilities.formatDate(val, tz, "yyyy-MM")
                : Utilities.formatDate(val, tz, "yyyy-MM-dd");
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

    return jsonOut({
      ok: true,
      action: "pull",
      sheetUrl: ss.getUrl(),
      updatedAt: new Date().toISOString(),
      data: data,
      adminEmails: readAdminEmails(ss)
    });
  } catch (err) {
    return jsonOut({ ok: false, error: String(err) });
  }
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var raw = e && e.postData && e.postData.contents ? e.postData.contents : "{}";
    var payload = JSON.parse(raw);
    var ss = SpreadsheetApp.getActiveSpreadsheet();

    // Action 1: Safe atomic append for live website orders
    if (payload.action === "appendOrder" && payload.order) {
      var ord = payload.order;
      var cSchema = TAB_SCHEMAS["Customer Ledger"];
      var cSh = getOrCreateSheet(ss, "Customer Ledger", cSchema.headers);
      var newRow = cSchema.headers.map(function(h) {
        return ord[h] !== undefined && ord[h] !== null ? ord[h] : "";
      });
      cSh.insertRowAfter(1);
      cSh.getRange(2, 1, 1, newRow.length).setValues([newRow]);
      return jsonOut({
        ok: true,
        action: "appendOrder",
        sheetUrl: ss.getUrl(),
        updatedAt: new Date().toISOString()
      });
    }

    // Action 2: Full push of all 6 tabs (+ optional Admin Emails tab)
    var db = payload.data || payload;
    Object.keys(TAB_SCHEMAS).forEach(function(tabName) {
      var schema = TAB_SCHEMAS[tabName];
      var sh = getOrCreateSheet(ss, tabName, schema.headers);
      var records = Array.isArray(db[schema.key]) ? db[schema.key] : [];

      sh.clearContents();
      var output = [schema.headers];
      records.forEach(function(rec) {
        output.push(schema.headers.map(function(h) {
          return rec && rec[h] !== undefined && rec[h] !== null ? rec[h] : "";
        }));
      });

      sh.getRange(1, 1, output.length, schema.headers.length).setValues(output);
      sh.getRange(1, 1, 1, schema.headers.length)
        .setBackground("#064e3b")
        .setFontColor("#ffffff")
        .setFontWeight("bold");
      sh.setFrozenRows(1);
    });

    if (Array.isArray(payload.adminEmails)) {
      writeAdminEmails(ss, payload.adminEmails);
    }

    return jsonOut({
      ok: true,
      action: "push",
      sheetUrl: ss.getUrl(),
      updatedAt: new Date().toISOString()
    });
  } catch (err) {
    return jsonOut({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}
