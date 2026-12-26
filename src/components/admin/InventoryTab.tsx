"use client";

import { useState } from "react";
import { AlertTriangle, Minus, Plus, Trash2 } from "lucide-react";
import { useFarm } from "@/lib/farm-context";

export function InventoryTab() {
  const { db, updateInventoryStock, addInventoryItem, deleteInventoryItem } =
    useFarm();
  const [name, setName] = useState("");
  const [unit, setUnit] = useState("Bags (50kg)");
  const [badge, setBadge] = useState("Feed Stock");
  const [min, setMin] = useState("10");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    addInventoryItem({
      name: name.trim(),
      unit: unit.trim(),
      badge: badge.trim() || "Stock",
      current: 0,
      min: Math.max(0, parseInt(min, 10) || 10),
    });
    setName("");
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleAdd}
        className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4"
      >
        <h3 className="font-heading font-extrabold text-sm text-slate-900">
          Add New Inventory Item
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="lg:col-span-2">
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Hi-Tech Wanda 42"
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
            />
          </div>
          <input
            type="text"
            required
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            placeholder="Unit"
            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
          />
          <div className="flex gap-2">
            <input
              type="text"
              value={badge}
              onChange={(e) => setBadge(e.target.value)}
              placeholder="Tag"
              className="w-2/3 px-3 py-2 text-xs rounded-xl border border-slate-300"
            />
            <input
              type="number"
              min="0"
              value={min}
              onChange={(e) => setMin(e.target.value)}
              placeholder="Min"
              className="w-1/3 px-2 py-2 text-xs rounded-xl border border-slate-300"
            />
          </div>
          <button
            type="submit"
            className="btn-pill-green py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Item
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {db.inventory.map((item) => {
          const isLow = item.current < item.min;
          const pct =
            item.min > 0 ? Math.min(100, Math.round((item.current / item.min) * 100)) : 100;
          return (
            <div
              key={item.id}
              className={`bg-white rounded-3xl p-6 border shadow-sm space-y-4 ${
                isLow ? "border-amber-300" : "border-slate-200"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="bg-amber-100 text-amber-900 font-extrabold text-[10px] px-2.5 py-1 rounded-full uppercase border border-amber-200">
                  {item.badge}
                </span>
                <div className="flex items-center gap-2">
                  {isLow ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full">
                      <AlertTriangle className="w-3 h-3" /> Low
                    </span>
                  ) : null}
                  <button
                    onClick={() => {
                      if (window.confirm(`Remove ${item.name}?`)) {
                        deleteInventoryItem(item.id);
                      }
                    }}
                    className="text-slate-400 hover:text-rose-600 cursor-pointer"
                    title="Delete item"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div>
                <h4 className="font-heading font-extrabold text-base text-slate-900">
                  {item.name}
                </h4>
                <div className="font-heading font-black text-2xl text-slate-900 mt-1">
                  {item.current}{" "}
                  <span className="text-xs font-normal text-slate-500">
                    {item.unit}
                  </span>
                </div>
                <div className="mt-2 h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      isLow ? "bg-amber-500" : "bg-farm-600"
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  Reorder threshold: {item.min} {item.unit}
                </p>
              </div>

              <div className="grid grid-cols-4 gap-1.5 pt-1">
                <button
                  onClick={() => updateInventoryStock(item.id, -5)}
                  className="bg-slate-100 hover:bg-rose-100 text-rose-800 font-bold text-xs py-2 rounded-xl transition cursor-pointer"
                >
                  -5
                </button>
                <button
                  onClick={() => updateInventoryStock(item.id, -1)}
                  className="bg-slate-100 hover:bg-rose-100 text-rose-800 font-bold text-xs py-2 rounded-xl transition flex items-center justify-center cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => updateInventoryStock(item.id, 1)}
                  className="bg-slate-100 hover:bg-emerald-100 text-farm-800 font-bold text-xs py-2 rounded-xl transition flex items-center justify-center cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => updateInventoryStock(item.id, 5)}
                  className="bg-slate-100 hover:bg-emerald-100 text-farm-800 font-bold text-xs py-2 rounded-xl transition cursor-pointer"
                >
                  +5
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
