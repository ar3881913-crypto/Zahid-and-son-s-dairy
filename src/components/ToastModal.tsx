"use client";

import { CheckCircle2, Info, AlertCircle } from "lucide-react";
import { useFarm } from "@/lib/farm-context";

export function ToastModal() {
  const { toast, clearToast } = useFarm();
  if (!toast) return null;

  const isSuccess = toast.type === "success";
  const isError = toast.type === "error";

  return (
    <div
      data-lenis-prevent
      className="fixed inset-0 z-[100] bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={clearToast}
    >
      <div
        className="bg-white rounded-3xl max-w-sm w-full p-6 text-center shadow-2xl border border-slate-200 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={`w-14 h-14 mx-auto rounded-2xl flex items-center justify-center ${
            isSuccess
              ? "bg-emerald-100 text-farm-700"
              : isError
                ? "bg-rose-100 text-rose-700"
                : "bg-blue-100 text-blue-700"
          }`}
        >
          {isSuccess ? (
            <CheckCircle2 className="w-7 h-7" />
          ) : isError ? (
            <AlertCircle className="w-7 h-7" />
          ) : (
            <Info className="w-7 h-7" />
          )}
        </div>
        <div>
          <h3 className="font-heading font-extrabold text-lg text-slate-900">
            {toast.title}
          </h3>
          <p className="text-xs text-slate-600 mt-1 leading-relaxed">
            {toast.message}
          </p>
        </div>
        <button
          onClick={clearToast}
          className="w-full bg-slate-900 hover:bg-black text-white font-bold py-2.5 rounded-xl text-xs transition cursor-pointer"
        >
          Continue
        </button>
      </div>
    </div>
  );
}
