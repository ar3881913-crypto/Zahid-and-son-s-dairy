"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type {
  CustomerRecord,
  CustomerStatus,
  ExpenseRecord,
  FarmDatabase,
  InventoryItem,
  LivestockRecord,
  MilkLog,
  MilkmanRecord,
  ToastNotice,
} from "@/types/farm";
import {
  defaultDatabase,
  OWNER_PHOTO_KEY,
  STORAGE_KEY,
} from "@/lib/data";
import { downloadFile, getTodayISO } from "@/lib/format";
import {
  DEFAULT_SHEET_CONFIG,
  isValidAppsScriptUrl,
  loadSheetConfig,
  pullFromGoogleSheet,
  pushToGoogleSheet,
  saveSheetConfig,
  type SheetSyncConfig,
  type SheetSyncStatus,
} from "@/lib/sheets-sync";

function computeStatus(balance: number, paid: number): CustomerStatus {
  if (balance <= 0) return "Paid";
  if (paid > 0) return "Partial";
  return "Unpaid";
}

interface FarmContextValue {
  db: FarmDatabase;
  hydrated: boolean;
  ownerPhoto: string;
  toast: ToastNotice | null;
  notify: (title: string, message: string, type?: ToastNotice["type"]) => void;
  clearToast: () => void;
  setOwnerPhoto: (dataUrl: string) => void;
  addMilkLog: (entry: Omit<MilkLog, "id" | "total">) => void;
  deleteMilkLog: (id: number) => void;
  addCustomerRecord: (entry: Omit<CustomerRecord, "id" | "totalBill" | "balance" | "status">) => void;
  markCustomerPaid: (id: number) => void;
  deleteCustomerRecord: (id: number) => void;
  addMilkmanRecord: (entry: Omit<MilkmanRecord, "id" | "totalCost" | "balance">) => void;
  markMilkmanPaid: (id: number) => void;
  deleteMilkmanRecord: (id: number) => void;
  addExpense: (entry: Omit<ExpenseRecord, "id">) => void;
  deleteExpense: (id: number) => void;
  addLivestock: (entry: Omit<LivestockRecord, "id">) => void;
  deleteLivestock: (id: number) => void;
  updateInventoryStock: (id: number, delta: number) => void;
  addInventoryItem: (entry: Omit<InventoryItem, "id">) => void;
  deleteInventoryItem: (id: number) => void;
  exportBackupJSON: () => void;
  importBackupJSON: (jsonString: string) => { ok: boolean; error?: string };
  resetDatabase: () => void;
  sheetConfig: SheetSyncConfig;
  syncStatus: SheetSyncStatus;
  syncError: string;
  adminEmails: string[];
  setAdminEmails: (emails: string[]) => void;
  loadServerDatabase: (refreshFromSheet?: boolean) => Promise<boolean>;
  updateSheetConfig: (next: Partial<SheetSyncConfig>) => void;
  disconnectSheet: () => Promise<void>;
  syncPushNow: (overrideUrl?: string, overrideSheetUrl?: string) => Promise<{ ok: boolean; error?: string }>;
  syncPullNow: (overrideUrl?: string, overrideSheetUrl?: string) => Promise<{ ok: boolean; error?: string }>;
}

const FarmContext = createContext<FarmContextValue | null>(null);

export function FarmProvider({ children }: { children: React.ReactNode }) {
  const [db, setDb] = useState<FarmDatabase>(() =>
    JSON.parse(JSON.stringify(defaultDatabase)) as FarmDatabase
  );
  const [ownerPhoto, setOwnerPhotoState] = useState<string>("/owner_photo.jpg");
  const [hydrated, setHydrated] = useState(false);
  const [toast, setToast] = useState<ToastNotice | null>(null);
  const [sheetConfig, setSheetConfig] = useState<SheetSyncConfig>(DEFAULT_SHEET_CONFIG);
  const [syncStatus, setSyncStatus] = useState<SheetSyncStatus>("idle");
  const [syncError, setSyncError] = useState("");
  const [adminEmails, setAdminEmails] = useState<string[]>([]);
  const serverSyncEnabledRef = useRef(false);
  const autoSyncTimerRef = useRef<number | null>(null);
  const skipNextAutoSyncRef = useRef(true);
  const sheetConfigRef = useRef<SheetSyncConfig>(DEFAULT_SHEET_CONFIG);
  const dbRef = useRef<FarmDatabase>(db);

  useEffect(() => {
    sheetConfigRef.current = sheetConfig;
  }, [sheetConfig]);

  useEffect(() => {
    dbRef.current = db;
  }, [db]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<FarmDatabase>;
        setDb({
          milkLogs: Array.isArray(parsed.milkLogs) ? parsed.milkLogs : [],
          customerLedger: Array.isArray(parsed.customerLedger)
            ? parsed.customerLedger
            : [],
          milkmanLedger: Array.isArray(parsed.milkmanLedger)
            ? parsed.milkmanLedger
            : [],
          expenses: Array.isArray(parsed.expenses) ? parsed.expenses : [],
          livestock:
            Array.isArray(parsed.livestock) && parsed.livestock.length > 0
              ? parsed.livestock
              : defaultDatabase.livestock,
          inventory:
            Array.isArray(parsed.inventory) && parsed.inventory.length > 0
              ? parsed.inventory
              : defaultDatabase.inventory,
        });
      }
      const savedPhoto = window.localStorage.getItem(OWNER_PHOTO_KEY);
      if (savedPhoto) setOwnerPhotoState(savedPhoto);
      const loadedSheet = loadSheetConfig();
      setSheetConfig(loadedSheet);
      if (loadedSheet.webhookUrl && loadedSheet.lastSyncedAt) {
        setSyncStatus("synced");
      }
    } catch {
      // Keep default database on malformed localStorage
    } finally {
      setHydrated(true);
    }
  }, []);

  const persist = useCallback((updater: (prev: FarmDatabase) => FarmDatabase) => {
    setDb((prev) => {
      const next = updater(prev);
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore quota errors
      }
      return next;
    });
    skipNextAutoSyncRef.current = false;
  }, []);

  const clearToast = useCallback(() => setToast(null), []);

  const notify = useCallback(
    (title: string, message: string, type: ToastNotice["type"] = "success") => {
      setToast({ title, message, type });
    },
    []
  );

  const updateSheetConfig = useCallback((partial: Partial<SheetSyncConfig>) => {
    setSheetConfig((prev) => {
      const next = { ...prev, ...partial };
      saveSheetConfig(next);
      return next;
    });
  }, []);

  const disconnectSheet = useCallback(async () => {
    if (autoSyncTimerRef.current) {
      window.clearTimeout(autoSyncTimerRef.current);
      autoSyncTimerRef.current = null;
    }
    try {
      await fetch("/api/sheets-sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "disconnect" }),
      });
    } catch {
      // Ignore network errors on disconnect
    }
    setSheetConfig(DEFAULT_SHEET_CONFIG);
    saveSheetConfig(DEFAULT_SHEET_CONFIG);
    setSyncStatus("idle");
    setSyncError("");
    notify("Disconnected", "Google Sheet sync link removed from server.", "info");
  }, [notify]);

  const loadServerDatabase = useCallback(
    async (refreshFromSheet = false): Promise<boolean> => {
      try {
        const res = await fetch(
          `/api/admin/data${refreshFromSheet ? "?refresh=1" : ""}`,
          { cache: "no-store" }
        );
        if (!res.ok) return false;
        const json = (await res.json()) as {
          ok?: boolean;
          db?: FarmDatabase;
          adminEmails?: string[];
          webhookUrl?: string;
          sheetUrl?: string;
          lastSyncedAt?: string | null;
        };
        if (!json.ok || !json.db) return false;

        serverSyncEnabledRef.current = true;
        skipNextAutoSyncRef.current = true;
        setDb(json.db);
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(json.db));
        } catch {
          // Ignore quota errors
        }
        if (Array.isArray(json.adminEmails)) {
          setAdminEmails(json.adminEmails);
        }
        const nextCfg: Partial<SheetSyncConfig> = {};
        if (typeof json.webhookUrl === "string" && json.webhookUrl.trim()) {
          nextCfg.webhookUrl = json.webhookUrl.trim();
        }
        if (typeof json.sheetUrl === "string" && json.sheetUrl.trim()) {
          nextCfg.sheetUrl = json.sheetUrl.trim();
        }
        if (json.lastSyncedAt !== undefined && json.lastSyncedAt !== null) {
          nextCfg.lastSyncedAt = json.lastSyncedAt;
        }
        if (Object.keys(nextCfg).length > 0) {
          updateSheetConfig(nextCfg);
        }
        if (json.webhookUrl && json.lastSyncedAt) {
          setSyncStatus("synced");
        }
        return true;
      } catch {
        return false;
      }
    },
    [updateSheetConfig]
  );

  const syncPushNow = useCallback(
    async (overrideUrl?: string, overrideSheetUrl?: string) => {
      const targetUrl = (overrideUrl ?? sheetConfigRef.current.webhookUrl).trim();
      const targetSheetUrl = (overrideSheetUrl ?? sheetConfigRef.current.sheetUrl).trim();
      setSyncStatus("syncing");
      setSyncError("");
      const res = await pushToGoogleSheet(targetUrl, dbRef.current, targetSheetUrl);
      if (res.ok) {
        const nextCfg: Partial<SheetSyncConfig> = {
          lastSyncedAt: res.updatedAt || new Date().toISOString(),
        };
        if (targetUrl) nextCfg.webhookUrl = targetUrl;
        if (res.sheetUrl || targetSheetUrl) nextCfg.sheetUrl = res.sheetUrl || targetSheetUrl;
        updateSheetConfig(nextCfg);
        setSyncStatus("synced");
        notify("Synced to Google Sheet", "All tabs updated & saved server-side.", "success");
        return { ok: true };
      }
      if (res.status === 401) {
        window.dispatchEvent(new Event("zs-admin-unauthorized"));
        setSyncStatus("idle");
        setSyncError("");
        return { ok: false, error: "Session expired. Please sign in again." };
      }
      setSyncStatus("error");
      setSyncError(res.error || "Sync failed.");
      notify("Sheet Sync Failed", res.error || "Could not push to Google Sheet.", "error");
      return { ok: false, error: res.error };
    },
    [notify, updateSheetConfig]
  );

  const syncPullNow = useCallback(
    async (overrideUrl?: string, overrideSheetUrl?: string) => {
      const targetUrl = (overrideUrl ?? sheetConfigRef.current.webhookUrl).trim();
      const targetSheetUrl = (overrideSheetUrl ?? sheetConfigRef.current.sheetUrl).trim();
      setSyncStatus("syncing");
      setSyncError("");
      const res = await pullFromGoogleSheet(targetUrl, targetSheetUrl);
      if (res.ok && res.data) {
        const parsed = res.data;
        skipNextAutoSyncRef.current = true;
        const nextDb: FarmDatabase = {
          milkLogs: Array.isArray(parsed.milkLogs) ? parsed.milkLogs : [],
          customerLedger: Array.isArray(parsed.customerLedger)
            ? parsed.customerLedger
            : [],
          milkmanLedger: Array.isArray(parsed.milkmanLedger)
            ? parsed.milkmanLedger
            : [],
          expenses: Array.isArray(parsed.expenses) ? parsed.expenses : [],
          livestock:
            Array.isArray(parsed.livestock) && parsed.livestock.length > 0
              ? parsed.livestock
              : defaultDatabase.livestock,
          inventory:
            Array.isArray(parsed.inventory) && parsed.inventory.length > 0
              ? parsed.inventory
              : defaultDatabase.inventory,
        };
        setDb(nextDb);
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextDb));
        } catch {
          // Ignore quota errors
        }
        if (Array.isArray(res.adminEmails) && res.adminEmails.length > 0) {
          setAdminEmails(res.adminEmails);
        }
        const nextCfg: Partial<SheetSyncConfig> = {
          lastSyncedAt: res.updatedAt || new Date().toISOString(),
        };
        if (targetUrl) nextCfg.webhookUrl = targetUrl;
        if (res.sheetUrl || targetSheetUrl) nextCfg.sheetUrl = res.sheetUrl || targetSheetUrl;
        updateSheetConfig(nextCfg);
        setSyncStatus("synced");
        notify("Pulled from Google Sheet", "Dashboard updated with latest sheet rows.", "success");
        return { ok: true };
      }
      if (res.status === 401) {
        window.dispatchEvent(new Event("zs-admin-unauthorized"));
        setSyncStatus("idle");
        setSyncError("");
        return { ok: false, error: "Session expired. Please sign in again." };
      }
      setSyncStatus("error");
      setSyncError(res.error || "Pull failed.");
      notify("Sheet Pull Failed", res.error || "Could not read from Google Sheet.", "error");
      return { ok: false, error: res.error };
    },
    [notify, updateSheetConfig]
  );

  // Debounced auto-save to shared server DB (+ Google Sheet push when connected)
  useEffect(() => {
    if (!hydrated || skipNextAutoSyncRef.current) return;
    if (!serverSyncEnabledRef.current) return;
    const cfg = sheetConfigRef.current;

    if (autoSyncTimerRef.current) window.clearTimeout(autoSyncTimerRef.current);
    autoSyncTimerRef.current = window.setTimeout(async () => {
      const shouldPushSheet = cfg.autoSync && isValidAppsScriptUrl(cfg.webhookUrl);
      if (shouldPushSheet) {
        setSyncStatus("syncing");
        setSyncError("");
      }
      try {
        const res = await fetch("/api/admin/data", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            db: dbRef.current,
            pushToSheet: shouldPushSheet,
          }),
        });
        if (res.status === 401) {
          serverSyncEnabledRef.current = false;
          window.dispatchEvent(new Event("zs-admin-unauthorized"));
          return;
        }
        if (!res.ok) return;
        const json = (await res.json()) as {
          ok?: boolean;
          sheetSynced?: boolean;
          lastSyncedAt?: string;
          sheetUrl?: string;
          sheetError?: string;
        };
        if (shouldPushSheet) {
          if (json.sheetSynced) {
            updateSheetConfig({
              lastSyncedAt: json.lastSyncedAt || new Date().toISOString(),
              ...(json.sheetUrl ? { sheetUrl: json.sheetUrl } : {}),
            });
            setSyncStatus("synced");
          } else if (json.sheetError) {
            setSyncStatus("error");
            setSyncError(json.sheetError);
          }
        }
      } catch {
        if (shouldPushSheet) {
          setSyncStatus("error");
          setSyncError("Auto-sync failed.");
        }
      }
    }, 900);

    return () => {
      if (autoSyncTimerRef.current) window.clearTimeout(autoSyncTimerRef.current);
    };
  }, [db, hydrated, updateSheetConfig]);

  const setOwnerPhoto = useCallback(
    (dataUrl: string) => {
      setOwnerPhotoState(dataUrl);
      try {
        window.localStorage.setItem(OWNER_PHOTO_KEY, dataUrl);
      } catch {
        // Ignore quota errors
      }
      notify("Photo Updated", "Custom owner profile picture saved.", "success");
    },
    [notify]
  );

  const addMilkLog = useCallback(
    (entry: Omit<MilkLog, "id" | "total">) => {
      const total = parseFloat((entry.morning + entry.evening).toFixed(1));
      persist((prev) => ({
        ...prev,
        milkLogs: [{ ...entry, id: Date.now(), total }, ...prev.milkLogs],
      }));
      notify("Daily Yield Saved", `Logged ${total} Liters for ${entry.date}.`, "success");
    },
    [persist, notify]
  );

  const deleteMilkLog = useCallback(
    (id: number) => {
      persist((prev) => ({
        ...prev,
        milkLogs: prev.milkLogs.filter((m) => m.id !== id),
      }));
      notify("Deleted", "Milk record removed.", "info");
    },
    [persist, notify]
  );

  const addCustomerRecord = useCallback(
    (entry: Omit<CustomerRecord, "id" | "totalBill" | "balance" | "status">) => {
      const totalBill = Math.round(entry.liters * entry.rate);
      const balance = Math.round(totalBill - entry.paid);
      const status = computeStatus(balance, entry.paid);
      persist((prev) => ({
        ...prev,
        customerLedger: [
          { ...entry, id: Date.now(), totalBill, balance, status },
          ...prev.customerLedger,
        ],
      }));
      notify("Account Saved", `Customer ledger updated for ${entry.name}.`, "success");
    },
    [persist, notify]
  );

  const markCustomerPaid = useCallback(
    (id: number) => {
      persist((prev) => ({
        ...prev,
        customerLedger: prev.customerLedger.map((c) =>
          c.id === id
            ? { ...c, paid: c.totalBill, balance: 0, status: "Paid" as const }
            : c
        ),
      }));
      notify("Payment Settled", "Customer account marked as Paid.", "success");
    },
    [persist, notify]
  );

  const deleteCustomerRecord = useCallback(
    (id: number) => {
      persist((prev) => ({
        ...prev,
        customerLedger: prev.customerLedger.filter((c) => c.id !== id),
      }));
      notify("Deleted", "Customer account removed.", "info");
    },
    [persist, notify]
  );

  const addMilkmanRecord = useCallback(
    (entry: Omit<MilkmanRecord, "id" | "totalCost" | "balance">) => {
      const totalCost = Math.round(entry.liters * entry.rate);
      const balance = Math.round(totalCost - entry.paid);
      persist((prev) => ({
        ...prev,
        milkmanLedger: [
          { ...entry, id: Date.now(), totalCost, balance },
          ...prev.milkmanLedger,
        ],
      }));
      notify("Wholesale Log Saved", `Delivery recorded for ${entry.name}.`, "success");
    },
    [persist, notify]
  );

  const markMilkmanPaid = useCallback(
    (id: number) => {
      persist((prev) => ({
        ...prev,
        milkmanLedger: prev.milkmanLedger.map((m) =>
          m.id === id ? { ...m, paid: m.totalCost, balance: 0 } : m
        ),
      }));
      notify("Payment Settled", "Wholesale balance cleared.", "success");
    },
    [persist, notify]
  );

  const deleteMilkmanRecord = useCallback(
    (id: number) => {
      persist((prev) => ({
        ...prev,
        milkmanLedger: prev.milkmanLedger.filter((m) => m.id !== id),
      }));
      notify("Deleted", "Wholesale delivery removed.", "info");
    },
    [persist, notify]
  );

  const addExpense = useCallback(
    (entry: Omit<ExpenseRecord, "id">) => {
      persist((prev) => ({
        ...prev,
        expenses: [{ ...entry, id: Date.now() }, ...prev.expenses],
      }));
      notify(
        "Expense Saved",
        `Recorded Rs. ${entry.amount.toLocaleString()} under ${entry.category}.`,
        "success"
      );
    },
    [persist, notify]
  );

  const deleteExpense = useCallback(
    (id: number) => {
      persist((prev) => ({
        ...prev,
        expenses: prev.expenses.filter((e) => e.id !== id),
      }));
      notify("Deleted", "Expense entry removed.", "info");
    },
    [persist, notify]
  );

  const addLivestock = useCallback(
    (entry: Omit<LivestockRecord, "id">) => {
      persist((prev) => ({
        ...prev,
        livestock: [{ ...entry, id: Date.now() }, ...prev.livestock],
      }));
      notify(
        "Animal Registered",
        `Tag ${entry.tag} (${entry.breed}) added to herd.`,
        "success"
      );
    },
    [persist, notify]
  );

  const deleteLivestock = useCallback(
    (id: number) => {
      persist((prev) => ({
        ...prev,
        livestock: prev.livestock.filter((l) => l.id !== id),
      }));
      notify("Removed", "Livestock record deleted.", "info");
    },
    [persist, notify]
  );

  const updateInventoryStock = useCallback(
    (id: number, delta: number) => {
      persist((prev) => ({
        ...prev,
        inventory: prev.inventory.map((item) =>
          item.id === id
            ? { ...item, current: Math.max(0, item.current + delta) }
            : item
        ),
      }));
    },
    [persist]
  );

  const addInventoryItem = useCallback(
    (entry: Omit<InventoryItem, "id">) => {
      persist((prev) => ({
        ...prev,
        inventory: [...prev.inventory, { ...entry, id: Date.now() }],
      }));
      notify("Stock Item Added", `${entry.name} added to inventory.`, "success");
    },
    [persist, notify]
  );

  const deleteInventoryItem = useCallback(
    (id: number) => {
      persist((prev) => ({
        ...prev,
        inventory: prev.inventory.filter((item) => item.id !== id),
      }));
      notify("Removed", "Inventory item deleted.", "info");
    },
    [persist, notify]
  );

  const exportBackupJSON = useCallback(() => {
    downloadFile(
      JSON.stringify(db, null, 2),
      `zahid_sons_dairy_backup_${getTodayISO()}.json`,
      "application/json"
    );
    notify("Backup Exported", "JSON backup file downloaded.", "success");
  }, [db, notify]);

  const importBackupJSON = useCallback(
    (jsonString: string): { ok: boolean; error?: string } => {
      try {
        const parsed = JSON.parse(jsonString) as Partial<FarmDatabase>;
        if (!parsed || typeof parsed !== "object") {
          return { ok: false, error: "Invalid JSON backup format." };
        }
        persist(() => ({
          milkLogs: Array.isArray(parsed.milkLogs) ? parsed.milkLogs : [],
          customerLedger: Array.isArray(parsed.customerLedger)
            ? parsed.customerLedger
            : [],
          milkmanLedger: Array.isArray(parsed.milkmanLedger)
            ? parsed.milkmanLedger
            : [],
          expenses: Array.isArray(parsed.expenses) ? parsed.expenses : [],
          livestock:
            Array.isArray(parsed.livestock) && parsed.livestock.length > 0
              ? parsed.livestock
              : defaultDatabase.livestock,
          inventory:
            Array.isArray(parsed.inventory) && parsed.inventory.length > 0
              ? parsed.inventory
              : defaultDatabase.inventory,
        }));
        notify("Backup Restored", "All farm records imported successfully.", "success");
        return { ok: true };
      } catch {
        return { ok: false, error: "Could not parse JSON file." };
      }
    },
    [persist, notify]
  );

  const resetDatabase = useCallback(() => {
    persist(() => JSON.parse(JSON.stringify(defaultDatabase)) as FarmDatabase);
    notify("Database Reset", "Farm records restored to clean default state.", "info");
  }, [persist, notify]);

  const value = useMemo<FarmContextValue>(
    () => ({
      db,
      hydrated,
      ownerPhoto,
      toast,
      notify,
      clearToast,
      setOwnerPhoto,
      addMilkLog,
      deleteMilkLog,
      addCustomerRecord,
      markCustomerPaid,
      deleteCustomerRecord,
      addMilkmanRecord,
      markMilkmanPaid,
      deleteMilkmanRecord,
      addExpense,
      deleteExpense,
      addLivestock,
      deleteLivestock,
      updateInventoryStock,
      addInventoryItem,
      deleteInventoryItem,
      exportBackupJSON,
      importBackupJSON,
      resetDatabase,
      sheetConfig,
      syncStatus,
      syncError,
      adminEmails,
      setAdminEmails,
      loadServerDatabase,
      updateSheetConfig,
      disconnectSheet,
      syncPushNow,
      syncPullNow,
    }),
    [
      db,
      hydrated,
      ownerPhoto,
      toast,
      notify,
      clearToast,
      setOwnerPhoto,
      addMilkLog,
      deleteMilkLog,
      addCustomerRecord,
      markCustomerPaid,
      deleteCustomerRecord,
      addMilkmanRecord,
      markMilkmanPaid,
      deleteMilkmanRecord,
      addExpense,
      deleteExpense,
      addLivestock,
      deleteLivestock,
      updateInventoryStock,
      addInventoryItem,
      deleteInventoryItem,
      exportBackupJSON,
      importBackupJSON,
      resetDatabase,
      sheetConfig,
      syncStatus,
      syncError,
      adminEmails,
      loadServerDatabase,
      updateSheetConfig,
      disconnectSheet,
      syncPushNow,
      syncPullNow,
    ]
  );

  return <FarmContext.Provider value={value}>{children}</FarmContext.Provider>;
}

export function useFarm(): FarmContextValue {
  const ctx = useContext(FarmContext);
  if (!ctx) throw new Error("useFarm must be used inside FarmProvider");
  return ctx;
}
