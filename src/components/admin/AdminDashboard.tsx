"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  Droplets,
  Users,
  Truck,
  ReceiptText,
  Beef,
  Package,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
  Download,
  RefreshCw,
  Sheet,
} from "lucide-react";
import { FARM_INFO } from "@/lib/data";
import { useFarm } from "@/lib/farm-context";
import { AdminLoginGate } from "@/components/admin/AdminLoginGate";
import { OverviewTab } from "@/components/admin/OverviewTab";
import { MilkLogsTab } from "@/components/admin/MilkLogsTab";
import { CustomersTab } from "@/components/admin/CustomersTab";
import { WholesaleTab } from "@/components/admin/WholesaleTab";
import { ExpensesTab } from "@/components/admin/ExpensesTab";
import { LivestockTab } from "@/components/admin/LivestockTab";
import { InventoryTab } from "@/components/admin/InventoryTab";
import { SettingsTab } from "@/components/admin/SettingsTab";

type AdminTabId =
  | "overview"
  | "milk"
  | "customers"
  | "wholesale"
  | "expenses"
  | "livestock"
  | "inventory"
  | "settings";

const TABS: {
  id: AdminTabId;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: "overview",
    label: "Overview",
    subtitle: "KPIs, charts & recent farm activity",
    icon: LayoutDashboard,
  },
  {
    id: "milk",
    label: "Daily Milk Logs",
    subtitle: "Morning & evening milking production records",
    icon: Droplets,
  },
  {
    id: "customers",
    label: "Customer Ledger",
    subtitle: "Monthly billing, slips & WhatsApp sharing",
    icon: Users,
  },
  {
    id: "wholesale",
    label: "Wholesale / Milkman",
    subtitle: "Bulk milk dispatches & pending recovery",
    icon: Truck,
  },
  {
    id: "expenses",
    label: "Farm Expenses",
    subtitle: "Track fodder, feed, vet, labor & fuel costs",
    icon: ReceiptText,
  },
  {
    id: "livestock",
    label: "Livestock Registry",
    subtitle: "Manage cows, tags, yields & health status",
    icon: Beef,
  },
  {
    id: "inventory",
    label: "Feed & Inventory",
    subtitle: "Monitor stock levels & low-stock alerts",
    icon: Package,
  },
  {
    id: "settings",
    label: "Settings & Backup",
    subtitle: "PIN security, owner photo & JSON backups",
    icon: Settings,
  },
];

export function AdminDashboard() {
  const {
    hydrated,
    ownerPhoto,
    exportBackupJSON,
    sheetConfig,
    syncStatus,
    syncPushNow,
    loadServerDatabase,
    notify,
  } = useFarm();
  const [authenticated, setAuthenticated] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [adminEmail, setAdminEmail] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTabId>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/admin/session", { cache: "no-store" });
        const json = (await res.json()) as {
          authenticated?: boolean;
          email?: string;
        };
        if (!active) return;
        if (json.authenticated) {
          setAuthenticated(true);
          setAdminEmail(json.email || "");
          await loadServerDatabase(false);
        }
      } catch {
        // Not authenticated
      } finally {
        if (active) setAuthChecked(true);
      }
    })();
    return () => {
      active = false;
    };
  }, [loadServerDatabase]);

  useEffect(() => {
    const onUnauth = () => {
      setAuthenticated(false);
      setAdminEmail("");
      notify("Session Expired", "Please sign in again with your Admin Email & PIN.", "info");
    };
    window.addEventListener("zs-admin-unauthorized", onUnauth);
    return () => window.removeEventListener("zs-admin-unauthorized", onUnauth);
  }, [notify]);

  const handleLoginSuccess = async (email: string) => {
    setAdminEmail(email);
    setAuthenticated(true);
    await loadServerDatabase(true);
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } catch {
      // Ignore network errors
    }
    setAuthenticated(false);
    setAdminEmail("");
  };

  const handleRefreshLive = async () => {
    setRefreshing(true);
    const ok = await loadServerDatabase(Boolean(sheetConfig.webhookUrl));
    setRefreshing(false);
    if (ok) {
      notify("Refreshed", "Loaded latest live orders & farm records.", "success");
    }
  };

  if (!hydrated || !authChecked) {
    return (
      <div className="min-h-screen bg-farm-950 flex items-center justify-center text-emerald-200 text-sm font-bold">
        Loading Zahid &amp; Sons Admin...
      </div>
    );
  }

  if (!authenticated) {
    return <AdminLoginGate onSuccess={handleLoginSuccess} />;
  }

  const currentTab = TABS.find((t) => t.id === activeTab) || TABS[0];

  const selectTab = (id: string) => {
    setActiveTab(id as AdminTabId);
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 bg-farm-950 text-emerald-100 border-r border-farm-900 flex-shrink-0 sticky top-0 h-screen">
        <div className="p-5 border-b border-farm-900/70 flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl overflow-hidden border-2 border-emerald-500 bg-farm-900 flex-shrink-0">
            <img
              src="/logo.png"
              alt={FARM_INFO.name}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="min-w-0">
            <div className="font-heading font-black text-base text-white truncate">
              {FARM_INFO.shortName}
            </div>
            <div className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">
              Admin Console
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                onClick={() => selectTab(tab.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  active
                    ? "bg-farm-700 text-white shadow-sm"
                    : "text-emerald-100/80 hover:bg-farm-900 hover:text-white"
                }`}
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-farm-900/70 space-y-2">
          <Link
            href="/"
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-bold bg-farm-900 hover:bg-farm-800 text-emerald-200 transition"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            View Live Website
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-rose-300 hover:bg-rose-950/60 transition cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Lock / Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen ? (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-slate-900/60 backdrop-blur-sm flex"
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            className="w-72 bg-farm-950 text-emerald-100 h-full flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b border-farm-900 flex items-center justify-between">
              <span className="font-heading font-black text-white">
                {FARM_INFO.shortName} Admin
              </span>
              <button
                onClick={() => setSidebarOpen(false)}
                className="text-emerald-200 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const active = tab.id === activeTab;
                return (
                  <button
                    key={tab.id}
                    onClick={() => selectTab(tab.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition ${
                      active
                        ? "bg-farm-700 text-white"
                        : "text-emerald-100/80 hover:bg-farm-900"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-3 border-t border-farm-900 space-y-2">
              <Link
                href="/"
                className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-bold bg-farm-900 text-emerald-200"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                View Live Website
              </Link>
              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-rose-300"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          </aside>
        </div>
      ) : null}

      {/* Main Panel */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-slate-200 text-slate-700"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-heading font-black text-base sm:text-lg text-slate-900 truncate">
                {currentTab.label}
              </h1>
              <p className="hidden sm:block text-[11px] text-slate-500 truncate">
                {currentTab.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-shrink-0">
            <button
              onClick={handleRefreshLive}
              disabled={refreshing}
              title="Refresh live orders & records"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-farm-700 ${refreshing ? "animate-spin" : ""}`} />
              Refresh
            </button>
            <button
              onClick={() => {
                if (sheetConfig.webhookUrl) {
                  syncPushNow();
                } else {
                  selectTab("settings");
                }
              }}
              title={
                sheetConfig.webhookUrl
                  ? "Push latest data to Google Sheet"
                  : "Connect Google Sheet in Settings"
              }
              className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                syncStatus === "synced"
                  ? "bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100"
                  : syncStatus === "syncing"
                  ? "bg-sky-50 text-sky-800 border-sky-200"
                  : syncStatus === "error"
                  ? "bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100"
                  : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
              }`}
            >
              <Sheet className="w-3.5 h-3.5" />
              {syncStatus === "synced"
                ? "Sheet Synced"
                : syncStatus === "syncing"
                ? "Syncing..."
                : syncStatus === "error"
                ? "Sync Error"
                : "Connect Sheet"}
            </button>
            <button
              onClick={exportBackupJSON}
              className="hidden sm:inline-flex items-center gap-1.5 btn-pill-outline px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-farm-700" />
              Backup JSON
            </button>
            <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
              <img
                src={ownerPhoto}
                alt="Owners"
                className="w-8 h-8 rounded-full object-cover border border-farm-700"
              />
              <span className="hidden md:block text-xs font-bold text-slate-700 max-w-[140px] truncate" title={adminEmail || "Owners"}>
                {adminEmail ? adminEmail.split("@")[0] : "Owners"}
              </span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {activeTab === "overview" ? (
            <OverviewTab onNavigateTab={selectTab} />
          ) : null}
          {activeTab === "milk" ? <MilkLogsTab /> : null}
          {activeTab === "customers" ? <CustomersTab /> : null}
          {activeTab === "wholesale" ? <WholesaleTab /> : null}
          {activeTab === "expenses" ? <ExpensesTab /> : null}
          {activeTab === "livestock" ? <LivestockTab /> : null}
          {activeTab === "inventory" ? <InventoryTab /> : null}
          {activeTab === "settings" ? <SettingsTab /> : null}
        </main>
      </div>
    </div>
  );
}
