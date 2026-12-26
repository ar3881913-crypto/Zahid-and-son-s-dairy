"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  MapPin,
  Phone,
  Mail,
  MessageCircle,
  ShoppingCart,
  Menu,
  X,
} from "lucide-react";
import { FARM_INFO } from "@/lib/data";
import { useFarm } from "@/lib/farm-context";
import { scrollToSection } from "@/components/SmoothScrollProvider";

interface BrandHeaderProps {
  activeSection: string;
  onSelectSection: (section: string) => void;
  onQuickOrder: () => void;
}

const NAV_ITEMS = [
  { id: "home", label: "Home", target: "home" },
  { id: "about", label: "About Us", target: "about-section" },
  { id: "cattle", label: "Our Cattle", target: "cattle-section" },
  { id: "milk", label: "Fresh Milk", target: "milk-products-section" },
  { id: "feeds", label: "Hi-Tech Feeds", target: "feeds-section" },
  { id: "contact", label: "Contact Us", target: "contact-section" },
];

export function BrandHeader({
  activeSection,
  onSelectSection,
  onQuickOrder,
}: BrandHeaderProps) {
  const { ownerPhoto } = useFarm();
  const [mobileOpen, setMobileOpen] = useState(false);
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

  const handleNav = (id: string, target: string) => {
    onSelectSection(id);
    scrollToSection(target);
    setMobileOpen(false);
  };

  return (
    <>
      {/* Top Utility Announcement Bar */}
      <div className="bg-farm-950 text-emerald-100 text-xs py-2.5 px-4 sm:px-8 border-b border-farm-900/50">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 sm:gap-6 text-[11px] sm:text-xs">
            <span className="flex items-center gap-1.5 text-emerald-200">
              <MapPin className="w-3.5 h-3.5 text-emerald-400" />
              {FARM_INFO.location}
            </span>
            <a
              href={`tel:${FARM_INFO.phoneRaw}`}
              className="flex items-center gap-1.5 hover:text-white transition"
            >
              <Phone className="w-3.5 h-3.5 text-emerald-400" />
              {FARM_INFO.phoneDisplay}
            </a>
            <a
              href={`mailto:${FARM_INFO.email}`}
              className="hidden md:flex items-center gap-1.5 hover:text-white transition"
            >
              <Mail className="w-3.5 h-3.5 text-emerald-400" />
              {FARM_INFO.email}
            </a>
          </div>
          <a
            href={`https://wa.me/${FARM_INFO.whatsappNumber}`}
            target="_blank"
            rel="noreferrer"
            className="hover:text-emerald-400 transition text-emerald-300 font-bold flex items-center gap-1.5"
          >
            <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
          </a>
        </div>
      </div>

      {/* Main Sticky White Navbar */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Brand Logo */}
            <button
              onClick={() => handleNav("home", "home")}
              className="flex items-center gap-3.5 cursor-pointer text-left"
            >
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl overflow-hidden bg-farm-950 flex items-center justify-center shadow-md border-2 border-farm-700 flex-shrink-0">
                <img
                  src="/logo.png"
                  alt={FARM_INFO.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <div className="font-heading font-black text-lg sm:text-xl tracking-tight text-farm-950 leading-tight">
                  {FARM_INFO.shortName}
                </div>
                <div className="text-[10px] font-bold text-farm-700 uppercase tracking-wider">
                  Dairy Farm • Healthy Cattle
                </div>
              </div>
            </button>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-1">
              {NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNav(item.id, item.target)}
                    className={`px-3.5 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
                      isActive
                        ? "bg-farm-800 text-white shadow-sm"
                        : "text-slate-700 hover:bg-slate-100 hover:text-farm-900"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}

              {isAdmin ? (
                <Link
                  href="/admin"
                  className="ml-1 px-4 py-2 rounded-full text-xs font-bold bg-emerald-50 text-farm-800 border border-emerald-200 hover:bg-emerald-100 transition flex items-center gap-1.5"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  Dashboard
                </Link>
              ) : null}
            </nav>

            {/* Right Action Controls */}
            <div className="flex items-center gap-2.5">
              <button
                onClick={onQuickOrder}
                className="hidden sm:flex btn-pill-green text-xs font-extrabold px-4 py-2.5 rounded-full items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <ShoppingCart className="w-3.5 h-3.5" />
                <span>Order Milk</span>
              </button>

              <div className="hidden md:flex items-center gap-2 pl-3 pr-1.5 py-1 rounded-full bg-slate-50 border border-slate-200">
                <span className="text-[11px] font-bold text-slate-700">
                  Owners
                </span>
                <img
                  src={ownerPhoto}
                  alt="Owners"
                  className="w-8 h-8 rounded-full object-cover border border-farm-700"
                />
              </div>

              <button
                onClick={() => setMobileOpen((prev) => !prev)}
                className="lg:hidden p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
                aria-label="Toggle menu"
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen ? (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2 shadow-lg">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                onClick={() => handleNav(item.id, item.target)}
                className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-bold transition ${
                  activeSection === item.id
                    ? "bg-farm-800 text-white"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                {item.label}
              </button>
            ))}
            {isAdmin ? (
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="w-full px-4 py-2.5 rounded-xl text-sm font-bold bg-emerald-50 text-farm-800 border border-emerald-200 flex items-center gap-2"
              >
                <LayoutDashboard className="w-4 h-4" />
                Admin Dashboard
              </Link>
            ) : null}
            <button
              onClick={() => {
                setMobileOpen(false);
                onQuickOrder();
              }}
              className="w-full btn-pill-green px-4 py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2"
            >
              <ShoppingCart className="w-4 h-4" />
              Order Fresh Milk
            </button>
          </div>
        ) : null}
      </header>
    </>
  );
}
