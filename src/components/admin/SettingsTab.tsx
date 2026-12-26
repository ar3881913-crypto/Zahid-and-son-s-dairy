"use client";

import { useEffect, useState } from "react";
import {
  Camera,
  Check,
  CloudUpload,
  CloudDownload,
  Copy,
  Download,
  ExternalLink,
  KeyRound,
  Mail,
  Plus,
  RotateCcw,
  Sheet,
  Trash2,
  Unlink,
  Upload,
} from "lucide-react";
import { DEFAULT_ADMIN_EMAILS } from "@/lib/data";
import { useFarm } from "@/lib/farm-context";
import {
  GOOGLE_APPS_SCRIPT_CODE,
  isValidAppsScriptUrl,
} from "@/lib/sheets-sync";

export function SettingsTab() {
  const {
    ownerPhoto,
    setOwnerPhoto,
    exportBackupJSON,
    importBackupJSON,
    resetDatabase,
    notify,
    sheetConfig,
    syncStatus,
    syncError,
    adminEmails,
    setAdminEmails,
    updateSheetConfig,
    disconnectSheet,
    syncPushNow,
    syncPullNow,
  } = useFarm();

  const [currentPin, setCurrentPin] = useState("");
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [webhookInput, setWebhookInput] = useState(sheetConfig.webhookUrl);
  const [sheetUrlInput, setSheetUrlInput] = useState(sheetConfig.sheetUrl);
  const [showScript, setShowScript] = useState(false);
  const [copiedScript, setCopiedScript] = useState(false);
  const [newEmailInput, setNewEmailInput] = useState("");

  useEffect(() => {
    if (sheetConfig.webhookUrl) setWebhookInput(sheetConfig.webhookUrl);
    if (sheetConfig.sheetUrl) setSheetUrlInput(sheetConfig.sheetUrl);
  }, [sheetConfig.webhookUrl, sheetConfig.sheetUrl]);

  useEffect(() => {
    fetch("/api/admin/emails", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((json: { ok?: boolean; adminEmails?: string[] } | null) => {
        if (json?.ok && Array.isArray(json.adminEmails)) {
          setAdminEmails(json.adminEmails);
        }
      })
      .catch(() => {});
  }, [setAdminEmails]);

  const handleAddAdminEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newEmailInput.trim().toLowerCase();
    if (!cleaned || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      notify("Invalid Email", "Please enter a valid email address.", "error");
      return;
    }
    try {
      const res = await fetch("/api/admin/emails", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleaned }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        adminEmails?: string[];
        error?: string;
      };
      if (res.ok && json.ok && Array.isArray(json.adminEmails)) {
        setAdminEmails(json.adminEmails);
        setNewEmailInput("");
        notify("Email Authorized", `${cleaned} can now log in from any device.`, "success");
      } else {
        notify("Failed", json.error || "Could not add email.", "error");
      }
    } catch {
      notify("Network Error", "Could not save authorized email.", "error");
    }
  };

  const handleRemoveAdminEmail = async (target: string) => {
    if (DEFAULT_ADMIN_EMAILS.map((e) => e.toLowerCase()).includes(target.toLowerCase())) {
      notify("Protected Email", "Primary built-in admin email cannot be removed here.", "info");
      return;
    }
    try {
      const res = await fetch("/api/admin/emails", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: target }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        adminEmails?: string[];
        error?: string;
      };
      if (res.ok && json.ok && Array.isArray(json.adminEmails)) {
        setAdminEmails(json.adminEmails);
        notify("Email Removed", `${target} removed from authorized list.`, "info");
      } else {
        notify("Failed", json.error || "Could not remove email.", "error");
      }
    } catch {
      notify("Network Error", "Could not remove authorized email.", "error");
    }
  };

  const handleSaveSheetConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = webhookInput.trim();
    if (cleaned && !isValidAppsScriptUrl(cleaned)) {
      notify(
        "Invalid URL",
        "Apps Script Web App URL must start with https://script.google.com/macros/s/ and end with /exec",
        "error"
      );
      return;
    }
    try {
      const res = await fetch("/api/sheets-sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "saveConfig",
          webhookUrl: cleaned,
          sheetUrl: sheetUrlInput.trim(),
        }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        notify("Save Failed", json.error || "Could not save webhook URL.", "error");
        return;
      }
      updateSheetConfig({
        webhookUrl: cleaned,
        sheetUrl: sheetUrlInput.trim(),
      });
      notify(
        "Google Sheet Linked Server-Side",
        cleaned
          ? "Live customer orders will now auto-append to your Google Sheet!"
          : "Cleared Google Sheet webhook URL.",
        "success"
      );
    } catch {
      notify("Network Error", "Could not save sync URL to server.", "error");
    }
  };

  const handleCopyScript = async () => {
    try {
      await navigator.clipboard.writeText(GOOGLE_APPS_SCRIPT_CODE);
      setCopiedScript(true);
      notify("Script Copied", "Paste it into Google Sheet → Extensions → Apps Script.", "success");
      setTimeout(() => setCopiedScript(false), 2500);
    } catch {
      setShowScript(true);
      notify("Copy Manually", "Click inside the code box and press Ctrl+A then Ctrl+C.", "info");
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setOwnerPhoto(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        const res = importBackupJSON(reader.result);
        if (!res.ok) {
          notify("Import Failed", res.error || "Invalid JSON file.", "error");
        }
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handlePinChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPin.trim().length < 4) {
      notify("Weak PIN", "New PIN/password must be at least 4 characters.", "error");
      return;
    }
    if (newPin !== confirmPin) {
      notify("Mismatch", "New PIN and confirmation do not match.", "error");
      return;
    }
    try {
      const res = await fetch("/api/admin/pin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPin: currentPin.trim(),
          newPin: newPin.trim(),
        }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        notify("Update Failed", json.error || "Current PIN is incorrect.", "error");
        return;
      }
      setCurrentPin("");
      setNewPin("");
      setConfirmPin("");
      notify("PIN Updated", "Your server Admin PIN has been updated for all devices.", "success");
    } catch {
      notify("Network Error", "Could not update PIN right now.", "error");
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Google Sheet Live Sync */}
      <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-emerald-200 shadow-sm space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-farm-800 flex items-center justify-center flex-shrink-0">
              <Sheet className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-heading font-extrabold text-base text-slate-900">
                Google Sheet Live Sync
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Link your own Google Sheet for two-way sync across all 6 tabs (Milk Logs, Customer Ledger, Wholesale, Expenses, Livestock, Inventory).
              </p>
            </div>
          </div>
          <span
            className={`text-[11px] font-bold px-3 py-1 rounded-full border ${
              syncStatus === "synced"
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : syncStatus === "syncing"
                ? "bg-sky-50 text-sky-700 border-sky-200"
                : syncStatus === "error"
                ? "bg-rose-50 text-rose-700 border-rose-200"
                : "bg-slate-100 text-slate-600 border-slate-200"
            }`}
          >
            {syncStatus === "synced"
              ? "Connected & Synced"
              : syncStatus === "syncing"
              ? "Syncing..."
              : syncStatus === "error"
              ? "Sync Error"
              : "Not Connected"}
          </span>
        </div>

        <form onSubmit={handleSaveSheetConfig} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Google Apps Script Web App URL (Required)
              </label>
              <input
                type="url"
                value={webhookInput}
                onChange={(e) => setWebhookInput(e.target.value)}
                placeholder="https://script.google.com/macros/s/.../exec"
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-300 font-mono focus:ring-2 focus:ring-farm-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Google Sheet Link (Optional — for quick open button)
              </label>
              <input
                type="url"
                value={sheetUrlInput}
                onChange={(e) => setSheetUrlInput(e.target.value)}
                placeholder="https://docs.google.com/spreadsheets/d/..."
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-300 font-mono focus:ring-2 focus:ring-farm-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={sheetConfig.autoSync}
                onChange={(e) => updateSheetConfig({ autoSync: e.target.checked })}
                className="w-4 h-4 accent-emerald-700 rounded"
              />
              Auto-sync to Google Sheet whenever a record changes
            </label>
            {sheetConfig.lastSyncedAt ? (
              <span className="text-[11px] text-slate-500">
                Last synced:{" "}
                <strong className="text-slate-700">
                  {new Date(sheetConfig.lastSyncedAt).toLocaleString()}
                </strong>
              </span>
            ) : null}
          </div>

          {syncError ? (
            <p className="text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
              {syncError}
            </p>
          ) : null}

          <div className="flex flex-wrap gap-2.5 pt-1">
            <button
              type="submit"
              className="btn-pill-green px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer"
            >
              Save Sync URL
            </button>
            <button
              type="button"
              disabled={syncStatus === "syncing"}
              onClick={() => syncPushNow(webhookInput, sheetUrlInput)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white transition cursor-pointer disabled:opacity-60"
            >
              <CloudUpload className="w-4 h-4" />
              Push to Sheet Now
            </button>
            <button
              type="button"
              disabled={syncStatus === "syncing"}
              onClick={() => {
                if (
                  window.confirm(
                    "Replace current records with data from your Google Sheet?"
                  )
                ) {
                  syncPullNow(webhookInput, sheetUrlInput);
                }
              }}
              className="inline-flex items-center gap-1.5 btn-pill-outline px-4 py-2 rounded-xl text-xs font-bold cursor-pointer disabled:opacity-60"
            >
              <CloudDownload className="w-4 h-4 text-farm-700" />
              Pull from Sheet
            </button>
            {sheetConfig.sheetUrl || sheetUrlInput.trim() ? (
              <a
                href={sheetConfig.sheetUrl || sheetUrlInput.trim()}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-50 hover:bg-emerald-100 text-farm-900 border border-emerald-200 transition"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Open Google Sheet
              </a>
            ) : null}
            {sheetConfig.webhookUrl ? (
              <button
                type="button"
                onClick={() => {
                  disconnectSheet();
                  setWebhookInput("");
                  setSheetUrlInput("");
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-rose-700 hover:bg-rose-50 border border-rose-200 transition cursor-pointer"
              >
                <Unlink className="w-3.5 h-3.5" />
                Disconnect
              </button>
            ) : null}
          </div>
        </form>

        {/* Setup Guide + Copyable Apps Script */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-xs font-extrabold text-slate-800">
              Quick Setup Steps (2 Minutes)
            </h4>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyScript}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-farm-800 hover:bg-farm-900 text-white text-[11px] font-bold cursor-pointer"
              >
                {copiedScript ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedScript ? "Copied!" : "Copy Apps Script Code"}
              </button>
              <button
                type="button"
                onClick={() => setShowScript((s) => !s)}
                className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-[11px] font-bold text-slate-700 cursor-pointer"
              >
                {showScript ? "Hide Code" : "View Code"}
              </button>
            </div>
          </div>
          <ol className="list-decimal list-inside text-[11px] text-slate-600 space-y-1">
            <li>Apni Google Sheet khol kar <strong>Extensions → Apps Script</strong> par click karein.</li>
            <li>Purana code delete kar ke upar <strong>Copy Apps Script Code</strong> paste karein aur Save karein.</li>
            <li><strong>Deploy → New deployment → Web app</strong> select karein (Execute as: <strong>Me</strong>, Who has access: <strong>Anyone</strong>).</li>
            <li>Authorize kar ke <strong>Web app URL</strong> copy karein, upar paste karein aur <strong>Save Sync URL → Push to Sheet Now</strong> dabayein.</li>
          </ol>
          {showScript ? (
            <textarea
              readOnly
              value={GOOGLE_APPS_SCRIPT_CODE}
              rows={10}
              onClick={(e) => (e.target as HTMLTextAreaElement).select()}
              className="w-full p-3 text-[11px] font-mono bg-slate-900 text-emerald-200 rounded-lg border border-slate-700 focus:outline-none"
            />
          ) : null}
        </div>
      </div>

      {/* Owner Photo */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
        <h3 className="font-heading font-extrabold text-sm text-slate-900">
          Owner Profile Photo
        </h3>
        <div className="flex items-center gap-4">
          <img
            src={ownerPhoto}
            alt="Owners"
            className="w-20 h-20 rounded-2xl object-cover border-2 border-farm-700 shadow"
          />
          <div className="space-y-2">
            <p className="text-xs text-slate-600">
              Updates across both the Admin Dashboard and the public website navbar/team card.
            </p>
            <label className="inline-flex items-center gap-1.5 btn-pill-green px-4 py-2 rounded-xl text-xs font-bold cursor-pointer">
              <Camera className="w-4 h-4" />
              Upload New Photo
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Admin PIN */}
      <form
        onSubmit={handlePinChange}
        className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-3"
      >
        <h3 className="font-heading font-extrabold text-sm text-slate-900 flex items-center gap-2">
          <KeyRound className="w-4 h-4 text-farm-700" />
          Change Admin Login PIN
        </h3>
        <input
          type="password"
          required
          value={currentPin}
          onChange={(e) => setCurrentPin(e.target.value)}
          placeholder="Current PIN (default: 1234)"
          className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
        />
        <div className="grid grid-cols-2 gap-3">
          <input
            type="password"
            required
            value={newPin}
            onChange={(e) => setNewPin(e.target.value)}
            placeholder="New PIN / Password"
            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
          />
          <input
            type="password"
            required
            value={confirmPin}
            onChange={(e) => setConfirmPin(e.target.value)}
            placeholder="Confirm New PIN"
            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
          />
        </div>
        <button
          type="submit"
          className="btn-pill-green px-5 py-2 rounded-xl text-xs font-extrabold cursor-pointer"
        >
          Update Admin PIN
        </button>
      </form>

      {/* Authorized Admin Emails */}
      <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
        <div>
          <h3 className="font-heading font-extrabold text-sm text-slate-900 flex items-center gap-2">
            <Mail className="w-4 h-4 text-farm-700" />
            Authorized Admin Emails
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Only these email addresses can log into the private <code className="bg-slate-100 px-1.5 py-0.5 rounded font-mono text-[11px]">/admin</code> link with the Admin PIN.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {adminEmails.map((em) => {
            const isDefault = DEFAULT_ADMIN_EMAILS.includes(em);
            return (
              <div
                key={em}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-semibold text-farm-900"
              >
                <Mail className="w-3.5 h-3.5 text-farm-700" />
                <span>{em}</span>
                {isDefault ? (
                  <span className="text-[10px] font-bold uppercase text-emerald-700 bg-white px-1.5 py-0.5 rounded-full border border-emerald-200">
                    Primary
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleRemoveAdminEmail(em)}
                    className="text-rose-500 hover:text-rose-700 cursor-pointer"
                    title="Remove email"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <form onSubmit={handleAddAdminEmail} className="flex flex-col sm:flex-row gap-2.5 max-w-lg">
          <input
            type="email"
            required
            value={newEmailInput}
            onChange={(e) => setNewEmailInput(e.target.value)}
            placeholder="Add another admin email..."
            className="flex-1 px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-farm-600 focus:outline-none"
          />
          <button
            type="submit"
            className="btn-pill-green px-4 py-2 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Email
          </button>
        </form>
      </div>

      {/* Data Backup & Restore */}
      <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
        <div>
          <h3 className="font-heading font-extrabold text-sm text-slate-900">
            Data Backup, Restore &amp; Reset
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Uses the same localStorage schema (<code className="bg-slate-100 px-1.5 py-0.5 rounded font-mono text-[11px]">zahid_farm_master_db_clean_v1</code>) as the HTML version, so you can export/import backups freely between both.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={exportBackupJSON}
            className="btn-pill-green px-5 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Export JSON Backup
          </button>

          <label className="btn-pill-outline px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer">
            <Upload className="w-4 h-4 text-farm-700" />
            Import JSON Backup
            <input
              type="file"
              accept="application/json,.json"
              onChange={handleImportJSON}
              className="hidden"
            />
          </label>

          <button
            onClick={() => {
              if (
                window.confirm(
                  "Reset ALL farm records to default? Consider exporting a JSON backup first."
                )
              ) {
                resetDatabase();
              }
            }}
            className="px-5 py-2.5 rounded-xl text-xs font-bold bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 flex items-center gap-2 transition cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Database
          </button>
        </div>
      </div>
    </div>
  );
}
