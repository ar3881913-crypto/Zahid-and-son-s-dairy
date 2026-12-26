"use client";

import { useMemo, useState } from "react";
import { Plus, Search, Trash2 } from "lucide-react";
import { EXPENSE_CATEGORIES, INCHARGE_OPTIONS } from "@/lib/data";
import { useFarm } from "@/lib/farm-context";
import { formatRs, getTodayISO } from "@/lib/format";

export function ExpensesTab() {
  const { db, addExpense, deleteExpense } = useFarm();
  const [date, setDate] = useState(getTodayISO);
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [amount, setAmount] = useState("");
  const [paidBy, setPaidBy] = useState(INCHARGE_OPTIONS[2]);
  const [desc, setDesc] = useState("");
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("all");

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return db.expenses.filter((e) => {
      const matchCat = catFilter === "all" || e.category === catFilter;
      const matchQ =
        e.desc.toLowerCase().includes(q) ||
        e.date.includes(q) ||
        (e.paidBy && e.paidBy.toLowerCase().includes(q));
      return matchCat && matchQ;
    });
  }, [db.expenses, search, catFilter]);

  const filteredTotal = useMemo(
    () => filtered.reduce((acc, item) => acc + Number(item.amount || 0), 0),
    [filtered]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addExpense({
      date,
      category,
      amount: parseFloat(amount) || 0,
      paidBy,
      desc: desc.trim(),
    });
    setAmount("");
    setDesc("");
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4"
      >
        <h3 className="font-heading font-extrabold text-sm text-slate-900">
          Record Farm Expense
        </h3>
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
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
            >
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Amount (Rs.)
            </label>
            <input
              type="number"
              min="1"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="e.g. 12500"
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Paid By
            </label>
            <select
              value={paidBy}
              onChange={(e) => setPaidBy(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
            >
              {INCHARGE_OPTIONS.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Description
            </label>
            <input
              type="text"
              required
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder="e.g. 10 bags Hi-Tech feed"
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              className="w-full bg-rose-700 hover:bg-rose-800 text-white py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Save
            </button>
          </div>
        </div>
      </form>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 flex-1">
            <div className="relative max-w-xs flex-1 min-w-[180px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search description, date..."
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-300"
              />
            </div>
            <select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
              className="px-3 py-2 text-xs rounded-xl border border-slate-300 font-semibold"
            >
              <option value="all">All Categories</option>
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="text-xs font-extrabold text-rose-700 bg-rose-50 border border-rose-200 px-3 py-1.5 rounded-full">
            Total Shown: {formatRs(filteredTotal)}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr className="text-left">
                <th className="p-3 font-bold">Date</th>
                <th className="p-3 font-bold">Category</th>
                <th className="p-3 font-bold">Description</th>
                <th className="p-3 font-bold">Paid By</th>
                <th className="p-3 font-bold text-right">Amount</th>
                <th className="p-3 font-bold text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400">
                    No expense records found.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-slate-100 hover:bg-slate-50 transition"
                  >
                    <td className="p-3 font-medium">{item.date}</td>
                    <td className="p-3">
                      <span className="bg-rose-50 text-rose-800 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-rose-200">
                        {item.category}
                      </span>
                    </td>
                    <td className="p-3 font-medium text-slate-800">
                      {item.desc}
                    </td>
                    <td className="p-3 text-slate-600">{item.paidBy}</td>
                    <td className="p-3 text-right font-black text-rose-700">
                      {formatRs(item.amount)}
                    </td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => {
                          if (window.confirm("Delete this expense record?")) {
                            deleteExpense(item.id);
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
