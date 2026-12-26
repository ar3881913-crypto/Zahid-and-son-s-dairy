"use client";

import { X, Printer, MessageCircle } from "lucide-react";
import type { CustomerRecord } from "@/types/farm";
import { FARM_INFO } from "@/lib/data";
import { buildCustomerWhatsAppUrl, formatRs } from "@/lib/format";

interface InvoiceModalProps {
  customer: CustomerRecord | null;
  onClose: () => void;
}

export function InvoiceModal({ customer, onClose }: InvoiceModalProps) {
  if (!customer) return null;

  return (
    <div
      data-lenis-prevent
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 print-area"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 pb-3 no-print">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Official Bill Slip
          </span>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="text-center space-y-1 pb-3 border-b border-slate-200">
          <h3 className="font-heading font-black text-xl text-slate-900 uppercase">
            {FARM_INFO.name}
          </h3>
          <p className="text-xs text-slate-500">
            Chak 46 F • {FARM_INFO.phoneDisplay}
          </p>
          <p className="text-[11px] text-farm-800 font-semibold">
            Owners: {FARM_INFO.owners}
          </p>
        </div>

        <div className="space-y-3 text-xs text-slate-700">
          <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-500 font-medium">Customer:</span>
              <strong className="text-slate-900">{customer.name}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 font-medium">Contact:</span>
              <span className="font-mono text-slate-800">
                {customer.phone || FARM_INFO.phoneDisplay}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 font-medium">Month:</span>
              <span className="text-slate-800 font-semibold">
                {customer.month}
              </span>
            </div>
          </div>

          <div className="border-t border-b border-slate-200 py-3 space-y-1.5 font-medium">
            <div className="flex justify-between">
              <span>Milk Supplied:</span>
              <strong>{customer.liters} Liters</strong>
            </div>
            <div className="flex justify-between">
              <span>Rate:</span>
              <span>{formatRs(customer.rate)} / L</span>
            </div>
            <div className="flex justify-between text-slate-900 font-bold text-sm pt-1">
              <span>Total Bill:</span>
              <span className="text-farm-800 font-black">
                {formatRs(customer.totalBill)}
              </span>
            </div>
            <div className="flex justify-between text-farm-700">
              <span>Paid:</span>
              <span>{formatRs(customer.paid)}</span>
            </div>
          </div>

          <div className="bg-rose-50 p-3 rounded-2xl border border-rose-200 flex justify-between items-center text-sm">
            <span className="font-bold text-rose-900">Remaining Due:</span>
            <span className="font-heading font-black text-rose-700 text-lg">
              {formatRs(customer.balance)}
            </span>
          </div>
        </div>

        <div className="no-print pt-3 flex gap-2">
          <button
            onClick={() => window.print()}
            className="flex-1 bg-slate-900 hover:bg-black text-white font-bold py-2.5 rounded-xl text-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-4 h-4" /> Print Receipt
          </button>
          <a
            href={buildCustomerWhatsAppUrl(customer)}
            target="_blank"
            rel="noreferrer"
            className="flex-1 btn-pill-green font-bold py-2.5 rounded-xl text-xs transition flex items-center justify-center gap-1.5"
          >
            <MessageCircle className="w-4 h-4" /> WhatsApp Slip
          </a>
        </div>
      </div>
    </div>
  );
}
