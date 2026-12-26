"use client";

import { useState } from "react";
import Link from "next/link";
import { Lock, Mail, ShieldCheck, ArrowLeft, Eye, EyeOff } from "lucide-react";
import { FARM_INFO } from "@/lib/data";

interface AdminLoginGateProps {
  onSuccess: (email: string) => void;
}

export function AdminLoginGate({ onSuccess }: AdminLoginGateProps) {
  const [email, setEmail] = useState("");
  const [pin, setPin] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          pin: pin.trim(),
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        email?: string;
        error?: string;
      };
      if (res.ok && json.ok) {
        onSuccess(json.email || email.trim().toLowerCase());
      } else {
        setError(json.error || "Access denied. Check your Admin Email and PIN.");
      }
    } catch {
      setError("Network error while verifying credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-farm-950 via-farm-900 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
        <div className="bg-gradient-to-r from-farm-900 to-farm-800 p-6 text-center text-white space-y-2">
          <div className="w-16 h-16 mx-auto rounded-2xl overflow-hidden border-2 border-emerald-400 shadow-lg bg-farm-950">
            <img
              src="/logo.png"
              alt={FARM_INFO.name}
              className="w-full h-full object-cover"
            />
          </div>
          <h1 className="font-heading font-black text-xl tracking-tight">
            {FARM_INFO.shortName} Admin
          </h1>
          <p className="text-xs text-emerald-200 flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5" />
            Protected Management Console
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Authorized Admin Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                autoFocus
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 text-sm font-semibold focus:ring-2 focus:ring-farm-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Admin PIN / Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPin ? "text" : "password"}
                required
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="Enter Admin PIN"
                className="w-full pl-10 pr-10 py-3 rounded-xl border border-slate-300 text-sm font-semibold focus:ring-2 focus:ring-farm-600 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPin((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                aria-label="Toggle PIN visibility"
              >
                {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {error ? (
              <p className="text-xs text-rose-600 font-semibold mt-2">{error}</p>
            ) : (
              <p className="text-[11px] text-slate-500 mt-2">
                Server-verified login — only authorized admin emails can view orders, ledger, or Google Sheet sync controls.
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-pill-green w-full py-3 rounded-xl text-sm font-extrabold shadow-md cursor-pointer disabled:opacity-60"
          >
            {loading ? "Verifying..." : "Unlock Admin Dashboard"}
          </button>

          <p className="text-[10px] text-slate-400 text-center leading-relaxed">
            Private direct-link access only — hidden from the public website.
          </p>

          <div className="pt-2 border-t border-slate-100 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-farm-800 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Public Website
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
