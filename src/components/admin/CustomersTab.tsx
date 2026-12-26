"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle,
  MessageCircle,
  Plus,
  Receipt,
  Search,
  Trash2,
} from "lucide-react";
import type { CustomerRecord } from "@/types/farm";
import { useFarm } from "@/lib/farm-context";
import {
  buildCustomerWhatsAppUrl,
  formatRs,
  getCurrentMonthISO,
} from "@/lib/format";
import { InvoiceModal } from "@/components/InvoiceModal";

export function CustomersTab() {
  const { db, addCustomerRecord, markCustomerPaid, deleteCustomerRecord } =
    useFarm();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [month, setMonth] = useState(getCurrentMonthISO);
  const [liters, setLiters] = useState("");
  const [rate, setRate] = useState("190");
  const [paid, setPaid] = useState("0");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "unpaid" | "paid">(
    "all"
  );
  const [invoiceCustomer, setInvoiceCustomer] =
    useState<CustomerRecord | null>(null);

  const previewBill = Math.round(
    (parseFloat(liters) || 0) * (parseFloat(rate) || 0)
  );
  const previewBalance = Math.round(previewBill - (parseFloat(paid) || 0));

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return db.customerLedger.filter((c) => {
      const matchQ =
        c.name.toLowerCase().includes(q) ||
        (c.phone && c.phone.toLowerCase().includes(q));
      if (statusFilter === "unpaid") return matchQ && c.balance > 0;
      if (statusFilter === "paid") return matchQ && c.balance <= 0;
      return matchQ;
    });
  }, [db.customerLedger, search, statusFilter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addCustomerRecord({
      name: name.trim(),
      phone: phone.trim() || "03001234567",
      month,
      liters: parseFloat(liters) || 0,
      rate: parseFloat(rate) || 0,
      paid: parseFloat(paid) || 0,
    });
    setName("");
    setPhone("");
    setLiters("");
    setPaid("0");
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-heading font-extrabold text-sm text-slate-900">
            Add Customer Milk Account
          </h3>
          <div className="flex items-center gap-2 text-xs font-bold">
            <span className="bg-slate-100 text-slate-700 px-3 py-1 rounded-full">
              Bill: {formatRs(previewBill)}
            </span>
            <span className="bg-rose-50 text-rose-700 border border-rose-200 px-3 py-1 rounded-full">
              Balance: {formatRs(previewBalance)}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
          <div className="lg:col-span-2">
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Customer Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Tariq Mehmood"
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-farm-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Phone
            </label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="03001234567"
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-farm-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Month
            </label>
            <input
              type="month"
              required
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-farm-500 focus:outline-none"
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
              placeholder="60"
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-farm-500 focus:outline-none"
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
                placeholder="Rate"
                className="w-1/2 px-2 py-2 text-xs rounded-xl border border-slate-300"
              />
              <input
                type="number"
                min="0"
                value={paid}
                onChange={(e) => setPaid(e.target.value)}
                placeholder="Paid"
                className="w-1/2 px-2 py-2 text-xs rounded-xl border border-slate-300"
              />
            </div>
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              className="btn-pill-green w-full py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Bill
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
              placeholder="Search customer or phone..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-farm-500 focus:outline-none"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as "all" | "unpaid" | "paid")
            }
            className="px-3 py-2 text-xs rounded-xl border border-slate-300 font-semibold"
          >
            <option value="all">All Status</option>
            <option value="unpaid">Unpaid / Partial</option>
            <option value="paid">Paid Only</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr className="text-left">
                <th className="p-3 font-bold">Customer</th>
                <th className="p-3 font-bold">Month</th>
                <th className="p-3 font-bold">Liters</th>
                <th className="p-3 font-bold">Rate</th>
                <th className="p-3 font-bold">Total Bill</th>
                <th className="p-3 font-bold">Paid</th>
                <th className="p-3 font-bold">Balance</th>
                <th className="p-3 font-bold">Status</th>
                <th className="p-3 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-slate-400">
                    No customer accounts found.
                  </td>
                </tr>
              ) : (
                filtered.map((c) => {
                  const badge =
                    c.status === "Paid"
                      ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                      : c.status === "Partial"
                        ? "bg-amber-100 text-amber-800 border-amber-200"
                        : "bg-rose-100 text-rose-800 border-rose-200";
                  return (
                    <tr
                      key={c.id}
                      className="border-b border-slate-100 hover:bg-slate-50 transition"
                    >
                      <td className="p-3">
                        <span className="font-bold text-slate-900 block">
                          {c.name}
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono">
                          {c.phone}
                        </span>
                      </td>
                      <td className="p-3">{c.month}</td>
                      <td className="p-3">{c.liters} L</td>
                      <td className="p-3">{formatRs(c.rate)}</td>
                      <td className="p-3 font-bold text-slate-900">
                        {formatRs(c.totalBill)}
                      </td>
                      <td className="p-3 text-farm-700 font-semibold">
                        {formatRs(c.paid)}
                      </td>
                      <td className="p-3 text-rose-700 font-bold">
                        {formatRs(c.balance)}
                      </td>
                      <td className="p-3">
                        <span
                          className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${badge}`}
                        >
                          {c.status}
                        </span>
                      </td>
                      <td className="p-3 text-right whitespace-nowrap space-x-1">
                        {c.balance > 0 ? (
                          <button
                            onClick={() => markCustomerPaid(c.id)}
                            className="inline-flex items-center gap-1 text-[11px] bg-emerald-50 hover:bg-emerald-100 text-farm-800 font-bold px-2.5 py-1 rounded-full cursor-pointer"
                            title="Mark as Paid"
                          >
                            <CheckCircle className="w-3.5 h-3.5" />
                            Paid
                          </button>
                        ) : null}
                        <button
                          onClick={() => setInvoiceCustomer(c)}
                          className="inline-flex items-center gap-1 text-[11px] btn-pill-outline font-bold px-2.5 py-1 rounded-full cursor-pointer"
                          title="Print Slip"
                        >
                          <Receipt className="w-3.5 h-3.5" />
                          Slip
                        </button>
                        <a
                          href={buildCustomerWhatsAppUrl(c)}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center text-[11px] bg-green-50 hover:bg-green-100 text-green-700 font-bold p-1.5 rounded-full"
                          title="WhatsApp Slip"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                        </a>
                        <button
                          onClick={() => {
                            if (window.confirm("Delete this customer record?")) {
                              deleteCustomerRecord(c.id);
                            }
                          }}
                          className="text-rose-500 hover:text-rose-700 p-1.5 rounded-lg hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <InvoiceModal
        customer={invoiceCustomer}
        onClose={() => setInvoiceCustomer(null)}
      />
    </div>
  );
}
