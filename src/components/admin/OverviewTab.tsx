"use client";

import { useMemo } from "react";
import {
  Droplets,
  Wallet,
  TrendingUp,
  TrendingDown,
  Beef,
  AlertTriangle,
  Truck,
  Clock,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { useFarm } from "@/lib/farm-context";
import { formatRs, getTodayISO } from "@/lib/format";

const PIE_COLORS = [
  "#065f46",
  "#16a34a",
  "#0ea5e9",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#64748b",
  "#14b8a6",
];

interface OverviewTabProps {
  onNavigateTab: (tab: string) => void;
}

export function OverviewTab({ onNavigateTab }: OverviewTabProps) {
  const { db } = useFarm();

  const stats = useMemo(() => {
    const todayStr = getTodayISO();
    const totalMilk = db.milkLogs.reduce((a, b) => a + Number(b.total || 0), 0);
    const todayLog = db.milkLogs.find((l) => l.date === todayStr);

    const custRevenue = db.customerLedger.reduce(
      (a, b) => a + Number(b.totalBill || 0),
      0
    );
    const custPaid = db.customerLedger.reduce(
      (a, b) => a + Number(b.paid || 0),
      0
    );
    const custPending = db.customerLedger.reduce(
      (a, b) => a + Number(b.balance || 0),
      0
    );

    const milkmanRevenue = db.milkmanLedger.reduce(
      (a, b) => a + Number(b.totalCost || 0),
      0
    );
    const milkmanPaid = db.milkmanLedger.reduce(
      (a, b) => a + Number(b.paid || 0),
      0
    );
    const milkmanPending = db.milkmanLedger.reduce(
      (a, b) => a + Number(b.balance || 0),
      0
    );

    const totalExpenses = db.expenses.reduce(
      (a, b) => a + Number(b.amount || 0),
      0
    );
    const totalRevenue = custRevenue + milkmanRevenue;
    const netProfit = totalRevenue - totalExpenses;
    const totalPending = custPending + milkmanPending;
    const recoveryRate =
      totalRevenue > 0
        ? Math.round(((custPaid + milkmanPaid) / totalRevenue) * 100)
        : 100;
    const lowStockCount = db.inventory.filter((i) => i.current < i.min).length;

    return {
      totalMilk,
      todayLog,
      custRevenue,
      custPending,
      milkmanRevenue,
      milkmanPending,
      totalRevenue,
      totalExpenses,
      netProfit,
      totalPending,
      recoveryRate,
      lowStockCount,
    };
  }, [db]);

  const milkChartData = useMemo(() => {
    return [...db.milkLogs]
      .slice(0, 10)
      .reverse()
      .map((l) => ({
        date: l.date.slice(5),
        Morning: l.morning,
        Evening: l.evening,
        Total: l.total,
      }));
  }, [db.milkLogs]);

  const financeChartData = useMemo(
    () => [
      { name: "Customers", value: stats.custRevenue },
      { name: "Wholesale", value: stats.milkmanRevenue },
      { name: "Expenses", value: stats.totalExpenses },
      { name: "Net Profit", value: Math.max(0, stats.netProfit) },
    ],
    [stats]
  );

  const expensePieData = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of db.expenses) {
      map.set(e.category, (map.get(e.category) || 0) + Number(e.amount || 0));
    }
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
  }, [db.expenses]);

  const recentMilk = db.milkLogs.slice(0, 5);
  const recentExpenses = db.expenses.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">Total Milk Yield</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-100 text-farm-700 flex items-center justify-center">
              <Droplets className="w-5 h-5" />
            </div>
          </div>
          <div className="font-heading font-black text-2xl text-slate-900 mt-3">
            {stats.totalMilk.toFixed(1)} L
          </div>
          <p className="text-[11px] text-farm-700 font-semibold mt-1">
            Today: {stats.todayLog ? `${stats.todayLog.total} L` : "0 L"} (AM:{" "}
            {stats.todayLog?.morning || 0} • PM: {stats.todayLog?.evening || 0})
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">Total Revenue</span>
            <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center">
              <Wallet className="w-5 h-5" />
            </div>
          </div>
          <div className="font-heading font-black text-2xl text-slate-900 mt-3">
            {formatRs(stats.totalRevenue)}
          </div>
          <p className="text-[11px] text-slate-500 font-semibold mt-1">
            Collection rate: <span className="text-farm-700">{stats.recoveryRate}%</span>
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">Total Expenses</span>
            <div className="w-9 h-9 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center">
              <TrendingDown className="w-5 h-5" />
            </div>
          </div>
          <div className="font-heading font-black text-2xl text-rose-700 mt-3">
            {formatRs(stats.totalExpenses)}
          </div>
          <p className="text-[11px] text-slate-500 font-semibold mt-1">
            {db.expenses.length} recorded voucher{db.expenses.length === 1 ? "" : "s"}
          </p>
        </div>

        <div
          className={`rounded-2xl p-5 border shadow-sm ${
            stats.netProfit >= 0
              ? "bg-gradient-to-br from-farm-900 to-farm-800 border-farm-800 text-white"
              : "bg-gradient-to-br from-rose-900 to-rose-800 border-rose-800 text-white"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-100">Net Profit</span>
            <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="font-heading font-black text-2xl mt-3">
            {formatRs(stats.netProfit)}
          </div>
          <p className="text-[11px] text-emerald-100 font-semibold mt-1">
            Pending Dues: {formatRs(stats.totalPending)}
          </p>
        </div>
      </div>

      {/* Secondary Mini KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          onClick={() => onNavigateTab("customers")}
          className="bg-white rounded-2xl p-4 border border-slate-200 hover:border-farm-400 text-left transition cursor-pointer"
        >
          <div className="flex items-center gap-2 text-xs text-slate-500 font-semibold">
            <Clock className="w-4 h-4 text-amber-600" />
            Customer Pending
          </div>
          <div className="font-heading font-black text-lg text-slate-900 mt-1">
            {formatRs(stats.custPending)}
          </div>
        </button>

        <button
          onClick={() => onNavigateTab("wholesale")}
          className="bg-white rounded-2xl p-4 border border-slate-200 hover:border-farm-400 text-left transition cursor-pointer"
        >
          <div className="flex items-center gap-2 text-xs text-slate-500 font-semibold">
            <Truck className="w-4 h-4 text-blue-600" />
            Wholesale Revenue
          </div>
          <div className="font-heading font-black text-lg text-slate-900 mt-1">
            {formatRs(stats.milkmanRevenue)}
          </div>
        </button>

        <button
          onClick={() => onNavigateTab("livestock")}
          className="bg-white rounded-2xl p-4 border border-slate-200 hover:border-farm-400 text-left transition cursor-pointer"
        >
          <div className="flex items-center gap-2 text-xs text-slate-500 font-semibold">
            <Beef className="w-4 h-4 text-farm-700" />
            Active Herd
          </div>
          <div className="font-heading font-black text-lg text-slate-900 mt-1">
            {db.livestock.length} Animals
          </div>
        </button>

        <button
          onClick={() => onNavigateTab("inventory")}
          className="bg-white rounded-2xl p-4 border border-slate-200 hover:border-amber-400 text-left transition cursor-pointer"
        >
          <div className="flex items-center gap-2 text-xs text-slate-500 font-semibold">
            <AlertTriangle className="w-4 h-4 text-rose-600" />
            Low Stock Alerts
          </div>
          <div className="font-heading font-black text-lg text-slate-900 mt-1">
            {stats.lowStockCount} Items
          </div>
        </button>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2 bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-heading font-extrabold text-sm text-slate-900">
                Milk Yield Trend
              </h3>
              <p className="text-[11px] text-slate-500">
                Recent daily total milk production (Liters)
              </p>
            </div>
            <button
              onClick={() => onNavigateTab("milk")}
              className="text-xs font-bold text-farm-700 hover:underline cursor-pointer"
            >
              Log Milk →
            </button>
          </div>
          {milkChartData.length === 0 ? (
            <div className="h-56 flex items-center justify-center text-xs text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
              Add milk yield logs to see your production trend chart.
            </div>
          ) : (
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={milkChartData}>
                  <defs>
                    <linearGradient id="milkFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#16a34a" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#16a34a" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="Total"
                    stroke="#065f46"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#milkFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <div className="mb-4">
            <h3 className="font-heading font-extrabold text-sm text-slate-900">
              Expense Breakdown
            </h3>
            <p className="text-[11px] text-slate-500">
              Share by spending category
            </p>
          </div>
          {expensePieData.length === 0 ? (
            <div className="h-56 flex items-center justify-center text-xs text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
              No expense entries yet.
            </div>
          ) : (
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={expensePieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={78}
                    paddingAngle={3}
                  >
                    {expensePieData.map((entry, idx) => (
                      <Cell
                        key={entry.name}
                        fill={PIE_COLORS[idx % PIE_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={(val: number) => formatRs(val)} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Finance Summary Bar + Recent Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <h3 className="font-heading font-extrabold text-sm text-slate-900 mb-3">
            Financial Snapshot
          </h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={financeChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip formatter={(val: number) => formatRs(val)} />
                <Bar dataKey="value" fill="#065f46" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-heading font-extrabold text-sm text-slate-900">
              Recent Milk Logs
            </h3>
            <button
              onClick={() => onNavigateTab("milk")}
              className="text-[11px] font-bold text-farm-700 hover:underline cursor-pointer"
            >
              View All
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="text-left text-slate-500 border-b border-slate-100">
                  <th className="py-2 font-bold">Date</th>
                  <th className="py-2 font-bold">AM</th>
                  <th className="py-2 font-bold">PM</th>
                  <th className="py-2 font-bold text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {recentMilk.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-slate-400">
                      No milk yield logs recorded yet.
                    </td>
                  </tr>
                ) : (
                  recentMilk.map((m) => (
                    <tr key={m.id} className="border-b border-slate-50">
                      <td className="py-2 font-medium">{m.date}</td>
                      <td className="py-2">{m.morning} L</td>
                      <td className="py-2">{m.evening} L</td>
                      <td className="py-2 text-right font-bold text-farm-800">
                        {m.total} L
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-heading font-extrabold text-sm text-slate-900">
              Recent Expenses
            </h3>
            <button
              onClick={() => onNavigateTab("expenses")}
              className="text-[11px] font-bold text-farm-700 hover:underline cursor-pointer"
            >
              View All
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="text-left text-slate-500 border-b border-slate-100">
                  <th className="py-2 font-bold">Category</th>
                  <th className="py-2 font-bold">Detail</th>
                  <th className="py-2 font-bold text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {recentExpenses.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="py-6 text-center text-slate-400">
                      No farm expenses recorded yet.
                    </td>
                  </tr>
                ) : (
                  recentExpenses.map((e) => (
                    <tr key={e.id} className="border-b border-slate-50">
                      <td className="py-2">
                        <span className="bg-slate-100 text-slate-700 text-[10px] font-bold px-2 py-0.5 rounded">
                          {e.category}
                        </span>
                      </td>
                      <td className="py-2 truncate max-w-[110px]">{e.desc}</td>
                      <td className="py-2 text-right font-bold text-rose-700">
                        {formatRs(e.amount)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
