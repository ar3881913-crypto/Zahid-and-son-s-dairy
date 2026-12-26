"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { FARM_INFO } from "@/lib/data";
import { scrollToSection } from "@/components/SmoothScrollProvider";

export function BrandFooter() {
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/session", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { authenticated?: boolean } | null) => {
        if (active && json?.authenticated) {
          setIsAdmin(true);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  return (
    <footer className="bg-farm-950 text-emerald-100 py-12 border-t border-farm-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" data-reveal>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-8 border-b border-farm-900/60">
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full overflow-hidden border border-emerald-600 bg-farm-900 flex-shrink-0">
                <img
                  src="/logo.png"
                  alt={FARM_INFO.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="font-heading font-black text-xl text-white">
                {FARM_INFO.name}
              </span>
            </div>
            <p className="text-xs text-slate-300 max-w-md leading-relaxed">
              {FARM_INFO.location}. Dedicated to sustainable cattle breeding,
              high-lactation nutrition, and delivering 100% pure fresh farm milk
              daily.
            </p>
          </div>

          <div className="space-y-2 text-xs">
            <h4 className="font-bold text-white text-sm">Quick Links</h4>
            <button
              onClick={() => scrollToSection("about-section")}
              className="block hover:text-white transition cursor-pointer"
            >
              About Our Farm
            </button>
            <button
              onClick={() => scrollToSection("cattle-section")}
              className="block hover:text-white transition cursor-pointer"
            >
              Our Cattle
            </button>
            <button
              onClick={() => scrollToSection("milk-products-section")}
              className="block hover:text-white transition cursor-pointer"
            >
              Fresh Milk
            </button>
            <button
              onClick={() => scrollToSection("feeds-section")}
              className="block hover:text-white transition cursor-pointer"
            >
              Hi-Tech Feeds
            </button>
            {isAdmin ? (
              <Link
                href="/admin"
                className="block text-emerald-300 font-semibold hover:text-white transition pt-1"
              >
                Admin Dashboard →
              </Link>
            ) : null}
          </div>

          <div className="space-y-2 text-xs">
            <h4 className="font-bold text-white text-sm">Farm Management</h4>
            <p>
              Owners: <strong className="text-white">{FARM_INFO.owners}</strong>
            </p>
            <p>
              Incharges:{" "}
              <strong className="text-white">{FARM_INFO.incharges}</strong>
            </p>
            <p>
              Phone:{" "}
              <strong className="text-emerald-300">
                {FARM_INFO.phoneDisplay}
              </strong>
            </p>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-400 gap-2">
          <p>&copy; {FARM_INFO.name} • All Rights Reserved</p>
          <p>Chak 46 F, Punjab • Healthy Cattle, Healthy Future</p>
        </div>
      </div>
    </footer>
  );
}
