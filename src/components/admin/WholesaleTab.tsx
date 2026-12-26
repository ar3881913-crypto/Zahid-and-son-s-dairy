"use client";

import { useMemo, useState } from "react";
import { CheckCircle, Plus, Search, Trash2 } from "lucide-react";
import { useFarm } from "@/lib/farm-context";
import { formatRs, getTodayISO } from "@/lib/format";

export function WholesaleTab() {
  const { db, addMilkmanRecord, markMilkmanPaid, deleteMilkmanRecord } =
    useFarm();
  const [date, setDate] = useState(getTodayISO);
  const [name, setName] = useState("");
  const [liters, setLiters] = useState("");
  const [rate, setRate] = useState("175");
  const [paid, setPaid] = useState("0");
  const [remarks, setRemarks] = useState("");
  const [search, setSearch] = useState("");

  const totalCost = Math.round(
    (parseFloat(liters) || 0) * (parseFloat(rate) || 0)
  );
  const balance = Math.round(totalCost - (parseFloat(paid) || 0));

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return db.milkmanLedger.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.date.includes(q) ||
        (m.remarks && m.remarks.toLowerCase().includes(q))
    );
  }, [db.milkmanLedger, search]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addMilkmanRecord({
      date,
      name: name.trim(),
      liters: parseFloat(liters) || 0,
      rate: parseFloat(rate) || 0,
      paid: parseFloat(paid) || 0,
      remarks: remarks.trim() || "Dispatched",
    });
    setName("");
    setLiters("");
    setPaid("0");
    setRemarks("");
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-heading font-extrabold text-sm text-slate-900">
            Log Wholesale / Milkman Dispatch
          </h3>
          <div className="flex items-center gap-2 text-xs font-bold">
            <span className="bg-slate-100 text-slate-700 px-3 py-1 rounded-full">
              Total: {formatRs(totalCost)}
            </span>
            <span className="bg-rose-50 text-rose-700 border border-rose-200 px-3 py-1 rounded-full">
              Balance: {formatRs(balance)}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Date
            </label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
            />
          </div>
          <div className="lg:col-span-2">
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Milkman / Distributor Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Nadeem Dairy Supplies"
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Liters
            </label>
            <input
              type="number"
              step="0.5"
              min="0"
              required
              value={liters}
              onChange={(e) => setLiters(e.target.value)}
              placeholder="40"
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Rate / Paid
            </label>
            <div className="flex gap-1.5">
              <input
                type="number"
                min="0"
                required
                value={rate}
                onChange={(e) => setRate(e.target.value)}
                className="w-1/2 px-2 py-2 text-xs rounded-xl border border-slate-300"
              />
              <input
                type="number"
                min="0"
                value={paid}
                onChange={(e) => setPaid(e.target.value)}
                className="w-1/2 px-2 py-2 text-xs rounded-xl border border-slate-300"
              />
            </div>
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Remarks
            </label>
            <input
              type="text"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Morning tanker"
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              className="btn-pill-green w-full py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Save
            </button>
          </div>
        </div>
      </form>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100">
          <div className="relative max-w-xs">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search distributor or date..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-300"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr className="text-left">
                <th className="p-3 font-bold">Date</th>
                <th className="p-3 font-bold">Distributor</th>
                <th className="p-3 font-bold">Liters</th>
                <th className="p-3 font-bold">Rate</th>
                <th className="p-3 font-bold">Total</th>
                <th className="p-3 font-bold">Paid</th>
                <th className="p-3 font-bold">Balance</th>
                <th className="p-3 font-bold">Remarks</th>
                <th className="p-3 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-slate-400">
                    No wholesale delivery logs found.
                  </td>
                </tr>
              ) : (
                filtered.map((m) => (
                  <tr
                    key={m.id}
                    className="border-b border-slate-100 hover:bg-slate-50 transition"
                  >
                    <td className="p-3 font-medium">{m.date}</td>
                    <td className="p-3 font-bold text-slate-900">{m.name}</td>
                    <td className="p-3">{m.liters} L</td>
                    <td className="p-3">{formatRs(m.rate)}</td>
                    <td className="p-3 font-bold">{formatRs(m.totalCost)}</td>
                    <td className="p-3 text-farm-700 font-semibold">
                      {formatRs(m.paid)}
                    </td>
                    <td className="p-3 text-rose-700 font-bold">
                      {formatRs(m.balance)}
                    </td>
                    <td className="p-3 text-slate-500">{m.remarks || "-"}</td>
                    <td className="p-3 text-right whitespace-nowrap space-x-1">
                      {m.balance > 0 ? (
                        <button
                          onClick={() => markMilkmanPaid(m.id)}
                          className="inline-flex items-center gap-1 text-[11px] bg-emerald-50 hover:bg-emerald-100 text-farm-800 font-bold px-2.5 py-1 rounded-full cursor-pointer"
                        >
                          <CheckCircle className="w-3.5 h-3.5" />
                          Paid
                        </button>
                      ) : null}
                      <button
                        onClick={() => {
                          if (window.confirm("Delete this wholesale entry?")) {
                            deleteMilkmanRecord(m.id);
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
