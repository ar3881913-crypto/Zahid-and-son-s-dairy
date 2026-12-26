"use client";

import { useState, useEffect } from "react";
import { X, MessageCircle } from "lucide-react";
import type { ProductItem } from "@/types/farm";
import { FARM_INFO } from "@/lib/data";
import { useFarm } from "@/lib/farm-context";
import { formatRs } from "@/lib/format";

interface OrderModalProps {
  product: ProductItem | null;
  onClose: () => void;
}

export function OrderModal({ product, onClose }: OrderModalProps) {
  const { notify } = useFarm();
  const [qty, setQty] = useState(2);
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [timing, setTiming] = useState("Morning (6:00 AM - 8:00 AM)");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (product) {
      setQty(2);
      setName("");
      setAddress("");
      setSubmitting(false);
    }
  }, [product]);

  if (!product) return null;

  const total = Math.round(product.rate * qty);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);

    try {
      // Save directly to central server store + Google Sheet (works from ANY phone/device!)
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          address: address.trim(),
          timing,
          liters: qty,
          rate: product.rate,
          productName: product.name,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        sheetSynced?: boolean;
        error?: string;
      };

      const text =
        `*ZAHID %26 SONS CATTLE FARM - FRESH MILK BOOKING*%0A` +
        `---------------------------------------%0A` +
        `*Product:* ${encodeURIComponent(product.name)}%0A` +
        `*Quantity:* ${qty} Liters%0A` +
        `*Total Amount:* ${encodeURIComponent(formatRs(total))}%0A` +
        `*Customer Name:* ${encodeURIComponent(name.trim())}%0A` +
        `*Delivery Address:* ${encodeURIComponent(address.trim())}%0A` +
        `*Preferred Delivery:* ${encodeURIComponent(timing)}%0A` +
        `---------------------------------------%0A` +
        `Kindly confirm order delivery. Thank you!`;

      window.open(
        `https://wa.me/${FARM_INFO.whatsappNumber}?text=${text}`,
        "_blank"
      );
      onClose();

      if (json.ok) {
        notify(
          "Order Confirmed",
          `Order for ${qty} L (${formatRs(total)}) saved automatically${json.sheetSynced ? " & synced to Google Sheet" : ""} and opened in WhatsApp.`,
          "success"
        );
      } else {
        notify(
          "Forwarded to WhatsApp",
          json.error || "Order opened in WhatsApp.",
          "info"
        );
      }
    } catch {
      notify(
        "Order Error",
        "Could not save order right now. Please complete your booking via WhatsApp.",
        "error"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      data-lenis-prevent
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <h3 className="font-heading font-bold text-base text-slate-900">
            Order: {product.name}
          </h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Quantity (Liters)
              </label>
              <input
                type="number"
                min="1"
                step="0.5"
                required
                value={qty}
                onChange={(e) => setQty(Math.max(0.5, Number(e.target.value)))}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-farm-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Rate / Liter
              </label>
              <input
                type="text"
                readOnly
                value={formatRs(product.rate)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 font-bold text-farm-800"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Your Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Muhammad Ali"
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-farm-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Delivery Address / Phone
            </label>
            <input
              type="text"
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="House / Street / Phone"
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-farm-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Preferred Delivery Time
            </label>
            <select
              value={timing}
              onChange={(e) => setTiming(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-farm-500 focus:outline-none"
            >
              <option>Morning (6:00 AM - 8:00 AM)</option>
              <option>Evening (5:00 PM - 7:00 PM)</option>
              <option>Farm Pickup</option>
            </select>
          </div>

          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3 flex items-center justify-between">
            <span className="text-xs font-bold text-farm-900">
              Total Order Amount:
            </span>
            <span className="font-heading font-black text-lg text-farm-800">
              {formatRs(total)}
            </span>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-pill-green w-full text-xs font-extrabold py-3 rounded-full flex items-center justify-center gap-2 shadow cursor-pointer disabled:opacity-60"
          >
            <MessageCircle className="w-4 h-4" />
            {submitting ? "Placing Order..." : "Confirm Order on WhatsApp"}
          </button>
        </form>
      </div>
    </div>
  );
}
