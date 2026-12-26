"use client";

import { useMemo, useState } from "react";
import { Download, Plus, Search, Trash2 } from "lucide-react";
import { INCHARGE_OPTIONS } from "@/lib/data";
import { useFarm } from "@/lib/farm-context";
import { exportMilkLogsCSV, getTodayISO } from "@/lib/format";

export function MilkLogsTab() {
  const { db, addMilkLog, deleteMilkLog } = useFarm();
  const [date, setDate] = useState(getTodayISO);
  const [morning, setMorning] = useState("");
  const [evening, setEvening] = useState("");
  const [incharge, setIncharge] = useState(INCHARGE_OPTIONS[0]);
  const [remarks, setRemarks] = useState("");
  const [search, setSearch] = useState("");

  const liveTotal =
    (parseFloat(morning) || 0) + (parseFloat(evening) || 0);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return db.milkLogs.filter(
      (m) =>
        m.date.includes(q) ||
        m.incharge.toLowerCase().includes(q) ||
        m.remarks.toLowerCase().includes(q)
    );
  }, [db.milkLogs, search]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addMilkLog({
      date,
      morning: parseFloat(morning) || 0,
      evening: parseFloat(evening) || 0,
      incharge,
      remarks: remarks.trim() || "Recorded",
    });
    setMorning("");
    setEvening("");
    setRemarks("");
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4"
      >
        <div className="flex items-center justify-between">
          <h3 className="font-heading font-extrabold text-sm text-slate-900">
            Log Daily Milk Yield
          </h3>
          <span className="text-xs font-extrabold text-farm-800 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
            Total: {liveTotal.toFixed(1)} L
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Date
            </label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-farm-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Morning (L)
            </label>
            <input
              type="number"
              step="0.5"
              min="0"
              required
              value={morning}
              onChange={(e) => setMorning(e.target.value)}
              placeholder="e.g. 22"
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-farm-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Evening (L)
            </label>
            <input
              type="number"
              step="0.5"
              min="0"
              required
              value={evening}
              onChange={(e) => setEvening(e.target.value)}
              placeholder="e.g. 18"
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-farm-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Incharge
            </label>
            <select
              value={incharge}
              onChange={(e) => setIncharge(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-farm-500 focus:outline-none"
            >
              {INCHARGE_OPTIONS.map((opt) => (
                <option key={opt}>{opt}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Remarks
            </label>
            <input
              type="text"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Quality / notes"
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-farm-500 focus:outline-none"
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              className="btn-pill-green w-full py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Save Log
            </button>
          </div>
        </div>
      </form>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-xs">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search date, incharge..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-farm-500 focus:outline-none"
            />
          </div>
          <button
            onClick={() => exportMilkLogsCSV(db.milkLogs)}
            className="btn-pill-outline text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr className="text-left">
                <th className="p-3 font-bold">Date</th>
                <th className="p-3 font-bold">Morning</th>
                <th className="p-3 font-bold">Evening</th>
                <th className="p-3 font-bold">Total</th>
                <th className="p-3 font-bold">Incharge</th>
                <th className="p-3 font-bold">Remarks</th>
                <th className="p-3 font-bold text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400">
                    No milk logs recorded yet. Add an entry above.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-slate-100 hover:bg-slate-50 transition"
                  >
                    <td className="p-3 font-semibold text-slate-900">
                      {item.date}
                    </td>
                    <td className="p-3">{item.morning} L</td>
                    <td className="p-3">{item.evening} L</td>
                    <td className="p-3 font-extrabold text-farm-800">
                      {item.total} L
                    </td>
                    <td className="p-3 text-slate-600">{item.incharge}</td>
                    <td className="p-3 text-slate-500 italic">
                      {item.remarks || "-"}
                    </td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => {
                          if (window.confirm("Delete this milk log?")) {
                            deleteMilkLog(item.id);
                          }
                        }}
                        className="text-rose-500 hover:text-rose-700 p-1.5 rounded-lg hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
