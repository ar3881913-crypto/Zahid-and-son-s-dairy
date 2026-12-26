"use client";

import { useState } from "react";
import {
  ArrowRight,
  Award,
  ShieldCheck,
  Leaf,
  Headset,
  Handshake,
  CheckCircle2,
  Beef,
  Wheat,
  Users,
  MessageCircle,
  MapPin,
  Phone,
  Navigation,
  Send,
  HeartHandshake,
} from "lucide-react";
import {
  FARM_INFO,
  feedsShowcase,
  productsCatalog,
} from "@/lib/data";
import { useFarm } from "@/lib/farm-context";
import { formatRs, normalizeImageSrc } from "@/lib/format";
import type { ProductItem } from "@/types/farm";
import {
  SmoothScrollProvider,
  scrollToSection,
} from "@/components/SmoothScrollProvider";
import { BrandHeader } from "@/components/BrandHeader";
import { BrandFooter } from "@/components/BrandFooter";
import { OrderModal } from "@/components/OrderModal";

const TRUST_FEATURES = [
  { icon: Award, label: "Healthy & Well-Bred Cattle" },
  { icon: ShieldCheck, label: "Expert Veterinary Care" },
  { icon: Leaf, label: "Organic & Natural Feeding" },
  { icon: Headset, label: "24/7 Customer Support" },
  { icon: Handshake, label: "Trusted by Farmers Across Pakistan" },
];

export function PublicHome() {
  const { db, ownerPhoto, notify } = useFarm();
  const [activeSection, setActiveSection] = useState("home");
  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(
    null
  );
  const [inqName, setInqName] = useState("");
  const [inqPhone, setInqPhone] = useState("");
  const [inqMsg, setInqMsg] = useState("");

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text =
      `*ZAHID %26 SONS CATTLE FARM - CONTACT INQUIRY*%0A` +
      `*Name:* ${encodeURIComponent(inqName.trim())}%0A` +
      `*Phone:* ${encodeURIComponent(inqPhone.trim())}%0A` +
      `*Message:* ${encodeURIComponent(inqMsg.trim())}`;

    window.open(
      `https://wa.me/${FARM_INFO.whatsappNumber}?text=${text}`,
      "_blank"
    );
    setInqName("");
    setInqPhone("");
    setInqMsg("");
    notify(
      "Message Sent",
      "Thank you! Farm management has received your inquiry via WhatsApp.",
      "success"
    );
  };

  return (
    <SmoothScrollProvider>
      <BrandHeader
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        onQuickOrder={() => setSelectedProduct(productsCatalog[0])}
      />

      <main>
        {/* SECTION 1: FULL-SCREEN HERO */}
        <section
          id="hero-banner-section"
          className="relative overflow-hidden bg-gradient-to-r from-emerald-50 via-teal-50 to-green-100 border-b border-slate-200 flex items-center"
        >
          <div className="absolute inset-0 z-0 opacity-40 mix-blend-multiply overflow-hidden">
            <img
              data-hero-parallax
              src="https://images.unsplash.com/photo-1500595046743-cd271d694d30?auto=format&fit=crop&w=2000&q=80"
              alt="Dairy Pasture"
              className="w-full h-[116%] -mt-[6%] object-cover"
            />
          </div>

          <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-24 sm:pt-16 sm:pb-28 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              {/* Left Copy */}
              <div className="lg:col-span-7 space-y-6">
                <div data-hero-item className="flex items-center gap-3">
                  <span className="w-8 h-[2px] bg-farm-600" />
                  <span className="text-xs sm:text-sm font-extrabold text-farm-700 tracking-wider uppercase">
                    Premium Quality Livestock
                  </span>
                  <span className="w-8 h-[2px] bg-farm-600" />
                </div>

                <div data-hero-item className="space-y-2">
                  <h1 className="font-heading font-black text-4xl sm:text-5xl lg:text-6xl text-slate-900 tracking-tight leading-none">
                    Cattle Farm
                  </h1>
                  <h2 className="font-heading font-bold text-2xl sm:text-3xl lg:text-4xl text-farm-800">
                    {FARM_INFO.tagline}
                  </h2>
                </div>

                <p
                  data-hero-item
                  className="text-slate-600 text-sm sm:text-base max-w-xl leading-relaxed"
                >
                  Welcome to the official portal of{" "}
                  <strong>{FARM_INFO.name}</strong> at Chak 46 F. Managed by{" "}
                  <strong>{FARM_INFO.owners}</strong>, we provide high-quality
                  Desi Cross and Brahman Cross cattle, expert veterinary care,
                  and modern farming solutions for a better tomorrow.
                </p>

                <div
                  data-hero-item
                  className="flex flex-wrap items-center gap-3.5 pt-2"
                >
                  <button
                    onClick={() => {
                      setActiveSection("cattle");
                      scrollToSection("cattle-section");
                    }}
                    className="btn-pill-green text-xs sm:text-sm font-extrabold px-7 py-3.5 rounded-full flex items-center gap-2.5 shadow-lg shadow-farm-900/15 cursor-pointer"
                  >
                    <span>Explore Our Farm</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setSelectedProduct(productsCatalog[0])}
                    className="btn-pill-outline text-xs sm:text-sm font-extrabold px-6 py-3.5 rounded-full flex items-center gap-2 shadow-sm cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4 text-farm-700" />
                    <span>Order Fresh Milk</span>
                  </button>
                </div>
              </div>

              {/* Right Hero Showcase Card */}
              <div
                data-hero-card
                className="lg:col-span-5 relative flex justify-center"
              >
                <div className="relative w-full max-w-md">
                  <div className="rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-white hover-lift">
                    <img
                      src="/brahman_cross.jpg"
                      alt="Champion Dairy Cattle"
                      className="w-full h-80 sm:h-96 object-cover object-center"
                    />
                    <div className="p-4 bg-white flex items-center justify-between border-t border-slate-100">
                      <div>
                        <span className="text-[10px] font-extrabold text-farm-700 uppercase tracking-wider block">
                          Pedigree Stock
                        </span>
                        <h4 className="font-heading font-black text-base text-slate-900">
                          Brahman &amp; Desi Cross Lines
                        </h4>
                      </div>
                      <span className="bg-farm-100 text-farm-800 text-xs font-bold px-3 py-1 rounded-full border border-farm-200">
                        Active Herd
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Floating 5-Feature Strip */}
        <div className="relative z-20 -mt-10 sm:-mt-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-100 p-5 sm:p-6 grid grid-cols-2 md:grid-cols-5 gap-4 sm:gap-6 md:divide-x divide-slate-100">
            {TRUST_FEATURES.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className={`flex items-center gap-3 ${idx > 0 ? "md:pl-4" : ""} ${
                    idx === TRUST_FEATURES.length - 1
                      ? "col-span-2 md:col-span-1"
                      : ""
                  }`}
                >
                  <div className="w-10 h-10 rounded-full bg-emerald-100 text-farm-700 flex items-center justify-center flex-shrink-0 shadow-sm">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h4 className="font-bold text-xs sm:text-sm text-slate-900 leading-tight">
                    {item.label}
                  </h4>
                </div>
              );
            })}
          </div>
        </div>

        {/* SECTION 2: ABOUT */}
        <section
          id="about-section"
          className="py-16 bg-white border-b border-slate-100"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-5 relative" data-reveal>
                <div className="relative w-full max-w-md mx-auto">
                  <div className="rounded-2xl overflow-hidden shadow-xl border-4 border-white transform -rotate-3 hover:rotate-0 transition duration-300">
                    <img
                      src="/desi_cross.jpg"
                      alt="Desi Cross Cow"
                      className="w-full h-56 sm:h-64 object-cover"
                    />
                  </div>
                  <div className="w-4/5 rounded-2xl overflow-hidden shadow-2xl border-4 border-white transform rotate-3 hover:rotate-0 transition duration-300 -mt-16 ml-auto relative z-10">
                    <img
                      src="https://images.unsplash.com/photo-1500595046743-cd271d694d30?auto=format&fit=crop&w=800&q=80"
                      alt="Modern Dairy Shed"
                      className="w-full h-44 sm:h-52 object-cover"
                    />
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-12 gap-8 items-center">
                <div className="sm:col-span-7 space-y-4" data-reveal>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-extrabold text-farm-700 tracking-wider uppercase">
                      About Our Farm
                    </span>
                    <span className="w-8 h-[2px] bg-farm-600" />
                  </div>
                  <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-slate-900 tracking-tight">
                    Committed to Better Farming
                  </h2>
                  <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                    <strong>{FARM_INFO.name}</strong> is dedicated to providing
                    healthy, high-quality cattle with modern dairy farming
                    practices. We believe in sustainable agriculture, animal
                    welfare, and supplying pure unadulterated milk to families
                    across Pakistan.
                  </p>
                  <ul className="space-y-2 text-xs font-semibold text-slate-700 pt-1">
                    {[
                      "Premium Quality Desi Cross & Brahman Cross Cattle",
                      "Modern Farm Facilities & Chilled Cold Storage",
                      "Healthy & Natural Free-Stall Barn Environment",
                    ].map((point) => (
                      <li key={point} className="flex items-center gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-farm-600 flex-shrink-0" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="pt-2">
                    <button
                      onClick={() => {
                        setActiveSection("cattle");
                        scrollToSection("cattle-section");
                      }}
                      className="btn-pill-green text-xs font-extrabold px-6 py-3 rounded-full flex items-center gap-2 shadow-sm cursor-pointer"
                    >
                      <span>Learn More</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Green Stats Card */}
                <div
                  data-reveal
                  className="sm:col-span-5 bg-gradient-to-br from-emerald-50 via-green-50 to-emerald-100/70 rounded-3xl p-6 border border-emerald-200/80 shadow-sm space-y-5"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-white text-farm-700 shadow-sm flex items-center justify-center flex-shrink-0">
                      <Beef className="w-6 h-6" />
                    </div>
                    <div>
                      <div
                        className="font-heading font-black text-2xl text-farm-950"
                        data-count-to={db.livestock.length}
                        data-count-suffix="+"
                      >
                        {db.livestock.length}+
                      </div>
                      <p className="text-xs text-farm-800 font-semibold">
                        Registered Cattle
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 border-t border-emerald-200/60 pt-4">
                    <div className="w-12 h-12 rounded-2xl bg-white text-farm-700 shadow-sm flex items-center justify-center flex-shrink-0">
                      <Wheat className="w-6 h-6" />
                    </div>
                    <div>
                      <div
                        className="font-heading font-black text-2xl text-farm-950"
                        data-count-to={50}
                        data-count-suffix="+"
                      >
                        50+
                      </div>
                      <p className="text-xs text-farm-800 font-semibold">
                        Acres Farm Area
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 border-t border-emerald-200/60 pt-4">
                    <div className="w-12 h-12 rounded-2xl bg-white text-farm-700 shadow-sm flex items-center justify-center flex-shrink-0">
                      <Users className="w-6 h-6" />
                    </div>
                    <div>
                      <div
                        className="font-heading font-black text-2xl text-farm-950"
                        data-count-to={1000}
                        data-count-suffix="+"
                      >
                        1000+
                      </div>
                      <p className="text-xs text-farm-800 font-semibold">
                        Happy Customers
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: CATTLE SHOWCASE */}
        <section
          id="cattle-section"
          className="py-16 bg-slate-50 border-b border-slate-200"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="text-center max-w-2xl mx-auto space-y-2" data-reveal>
              <div className="inline-flex items-center gap-2">
                <span className="w-6 h-[2px] bg-farm-600" />
                <span className="text-xs font-extrabold text-farm-700 uppercase tracking-wider">
                  Championship Breeds
                </span>
                <span className="w-6 h-[2px] bg-farm-600" />
              </div>
              <h2 className="font-heading font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900">
                Our Farm Cattle Showcase
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                Exclusively bred Desi Cross &amp; Brahman Cross high-yield
                milking lines, raised with science-backed nutrition.
              </p>
            </div>

            <div
              data-reveal-grid
              className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto"
            >
              {db.livestock.map((c) => (
                <div
                  key={c.id}
                  className="bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-sm hover-lift flex flex-col justify-between group"
                >
                  <div className="h-64 sm:h-80 overflow-hidden relative bg-slate-50">
                    <img
                      src={normalizeImageSrc(c.image)}
                      alt={c.breed}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute top-3.5 left-3.5 bg-farm-900 text-white font-mono font-bold text-xs px-3 py-1 rounded-full shadow">
                      {c.tag}
                    </span>
                    <span className="absolute top-3.5 right-3.5 bg-white/95 backdrop-blur text-farm-900 font-bold text-xs px-3.5 py-1 rounded-full shadow-sm">
                      {c.category}
                    </span>
                  </div>
                  <div className="p-6 space-y-3">
                    <h4 className="font-heading font-extrabold text-xl text-slate-900">
                      {c.breed}
                    </h4>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 pt-2 border-t border-slate-100">
                      <span>
                        Avg Daily Yield:{" "}
                        <strong className="text-farm-800 text-sm">
                          {c.yield > 0 ? `${c.yield} L/day` : "Milking"}
                        </strong>
                      </span>
                      <span className="text-farm-700 font-semibold inline-flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        {c.health}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 4: FRESH MILK */}
        <section
          id="milk-products-section"
          className="py-16 bg-white border-b border-slate-200"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="text-center max-w-2xl mx-auto space-y-2" data-reveal>
              <div className="inline-flex items-center gap-2">
                <span className="w-6 h-[2px] bg-farm-600" />
                <span className="text-xs font-extrabold text-farm-700 uppercase tracking-wider">
                  100% Pure &amp; Organic
                </span>
                <span className="w-6 h-[2px] bg-farm-600" />
              </div>
              <h2 className="font-heading font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900">
                Fresh Farm Milk &amp; Daily Booking
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                Directly chilled post-milking to preserve biological freshness,
                hygiene, and wholesome cream content.
              </p>
            </div>

            <div
              data-reveal-grid
              className="max-w-lg mx-auto"
            >
              <div className="bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-sm hover-lift flex flex-col group">
                <div className="h-64 sm:h-72 overflow-hidden relative bg-slate-100">
                  <img
                    src={productsCatalog[0].image}
                    alt="Fresh Farm Milk"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-5">
                  <button
                    onClick={() => setSelectedProduct(productsCatalog[0])}
                    className="btn-pill-green w-full text-xs sm:text-sm font-extrabold py-3.5 rounded-full flex items-center justify-center gap-2 shadow cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Order Fresh Milk Now
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 5: HI-TECH FEEDS */}
        <section
          id="feeds-section"
          className="py-16 bg-slate-50 border-b border-slate-200"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="text-center max-w-2xl mx-auto space-y-2" data-reveal>
              <div className="inline-flex items-center gap-2">
                <span className="w-6 h-[2px] bg-farm-600" />
                <span className="text-xs font-extrabold text-farm-700 uppercase tracking-wider">
                  Hi-Tech Nutrition
                </span>
                <span className="w-6 h-[2px] bg-farm-600" />
              </div>
              <h2 className="font-heading font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900">
                Hi-Tech Feeds &amp; Ration Standards
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                Formulated compound feeds for maximum lactation performance and
                accelerated calf rumen growth.
              </p>
            </div>

            <div
              data-reveal-grid
              className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto"
            >
              {feedsShowcase.map((feed) => (
                <div
                  key={feed.name}
                  className="bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-sm hover-lift flex flex-col group"
                >
                  <div className="h-64 sm:h-72 overflow-hidden relative bg-white flex items-center justify-center p-2 border-b border-slate-100">
                    <img
                      src={feed.image}
                      alt={feed.name}
                      className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute top-3.5 right-3.5 bg-amber-500 text-slate-950 font-bold text-[10px] px-3 py-1 rounded-full shadow">
                      {feed.tag}
                    </span>
                  </div>
                  <div className="p-6 space-y-3 flex-grow">
                    <h3 className="font-heading font-extrabold text-lg text-slate-900">
                      {feed.name}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {feed.desc}
                    </p>
                    <ul className="text-xs text-slate-700 space-y-1.5 list-disc list-inside bg-slate-50 p-3.5 rounded-2xl border border-slate-100 font-medium">
                      {feed.specs.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 6: LEADERSHIP */}
        <section
          id="team-section"
          className="py-16 bg-white border-b border-slate-200"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="text-center max-w-2xl mx-auto space-y-2" data-reveal>
              <div className="inline-flex items-center gap-2">
                <span className="w-6 h-[2px] bg-farm-600" />
                <span className="text-xs font-extrabold text-farm-700 uppercase tracking-wider">
                  Farm Administration
                </span>
                <span className="w-6 h-[2px] bg-farm-600" />
              </div>
              <h2 className="font-heading font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900">
                Leadership &amp; Operations Team
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                Dedicated directors, herd supervisors, and dairy specialists at{" "}
                {FARM_INFO.name}.
              </p>
            </div>

            <div data-reveal-grid className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200 hover-lift flex items-start gap-4">
                <img
                  src={ownerPhoto}
                  alt="Owners"
                  className="w-16 h-16 rounded-2xl object-cover border-2 border-farm-700 shadow flex-shrink-0"
                />
                <div>
                  <span className="bg-farm-100 text-farm-800 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase">
                    Executive Management
                  </span>
                  <h3 className="font-heading font-extrabold text-base text-slate-900 mt-1">
                    {FARM_INFO.owners}
                  </h3>
                  <p className="text-xs text-farm-800 font-semibold">
                    Farm Owners &amp; Managing Directors
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Directing herd genetics, feed formulation, and dairy
                    expansion.
                  </p>
                </div>
              </div>

              <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200 hover-lift flex items-start gap-4">
                <img
                  src="/abdulrehman.jpg"
                  alt="Abdulrehman"
                  className="w-16 h-16 rounded-2xl object-cover border-2 border-blue-600 shadow flex-shrink-0"
                />
                <div>
                  <span className="bg-blue-100 text-blue-800 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase">
                    Farm Incharges
                  </span>
                  <h3 className="font-heading font-extrabold text-base text-slate-900 mt-1">
                    Abdulrehman (with Ghulam Mustafa)
                  </h3>
                  <p className="text-xs text-blue-800 font-semibold">
                    Herd &amp; Operations Supervisors
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Managing daily milking records, feed rationing, and herd
                    health.
                  </p>
                </div>
              </div>

              <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200 hover-lift flex items-start gap-4">
                <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center flex-shrink-0">
                  <HeartHandshake className="w-8 h-8" />
                </div>
                <div>
                  <span className="bg-amber-100 text-amber-800 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase">
                    Senior Herdsman
                  </span>
                  <h3 className="font-heading font-extrabold text-base text-slate-900 mt-1">
                    {FARM_INFO.specialist}
                  </h3>
                  <p className="text-xs text-amber-800 font-semibold">
                    Dairy Specialist &amp; Milker
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Barn hygiene, cubicle sand bedding, and mechanical milking.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 7: CONTACT & GOOGLE MAPS */}
        <section
          id="contact-section"
          className="py-16 bg-slate-50 border-b border-slate-200"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="text-center max-w-2xl mx-auto space-y-2" data-reveal>
              <div className="inline-flex items-center gap-2">
                <span className="w-6 h-[2px] bg-farm-600" />
                <span className="text-xs font-extrabold text-farm-700 uppercase tracking-wider">
                  Get in Touch
                </span>
                <span className="w-6 h-[2px] bg-farm-600" />
              </div>
              <h2 className="font-heading font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900">
                Visit Our Farm at Chak 46 F
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                Navigate directly using Google Maps or connect with farm
                management via WhatsApp.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-6 space-y-6" data-reveal>
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
                  <h3 className="font-heading font-bold text-base text-slate-900 border-b border-slate-100 pb-2">
                    Farm Coordinates &amp; Direct Line
                  </h3>
                  <div className="space-y-3 text-xs text-slate-700">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg bg-emerald-100 text-farm-800 flex items-center justify-center flex-shrink-0">
                        <MapPin className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="font-bold text-slate-800">Farm Address:</p>
                        <p className="text-slate-600">
                          {FARM_INFO.name}, {FARM_INFO.location}
                        </p>
                        <p className="text-slate-500 font-mono text-[11px]">
                          {FARM_INFO.coordsLabel}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg bg-emerald-100 text-farm-800 flex items-center justify-center flex-shrink-0">
                        <Phone className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="font-bold text-slate-800">
                          Phone &amp; WhatsApp:
                        </p>
                        <p className="text-slate-700 font-bold">
                          {FARM_INFO.phoneDisplay}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <a
                      href={`https://www.google.com/maps?q=${FARM_INFO.lat},${FARM_INFO.lng}`}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-pill-green text-xs font-bold px-5 py-2.5 rounded-full flex items-center gap-2"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      Open on Google Maps
                    </a>
                    <a
                      href={`https://wa.me/${FARM_INFO.whatsappNumber}`}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-pill-outline text-xs font-bold px-5 py-2.5 rounded-full flex items-center gap-2 text-farm-800"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                      Direct WhatsApp
                    </a>
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
                  <h3 className="font-heading font-bold text-base text-slate-900 border-b border-slate-100 pb-2">
                    Send Online Inquiry
                  </h3>
                  <form onSubmit={handleInquirySubmit} className="space-y-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Your Full Name
                      </label>
                      <input
                        type="text"
                        required
                        value={inqName}
                        onChange={(e) => setInqName(e.target.value)}
                        placeholder="e.g. Tariq Mehmood"
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-farm-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        required
                        value={inqPhone}
                        onChange={(e) => setInqPhone(e.target.value)}
                        placeholder="03001234567"
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-farm-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Message Details
                      </label>
                      <textarea
                        rows={3}
                        required
                        value={inqMsg}
                        onChange={(e) => setInqMsg(e.target.value)}
                        placeholder="Inquire about fresh milk subscription, wholesale supply, or cattle breeding..."
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-farm-500 focus:outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      className="btn-pill-green w-full font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 shadow cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Submit Inquiry Message
                    </button>
                  </form>
                </div>
              </div>

              <div
                data-reveal
                className="lg:col-span-6 rounded-2xl overflow-hidden border border-slate-200 shadow-sm h-full min-h-[420px] bg-white"
              >
                <iframe
                  src={`https://maps.google.com/maps?q=${FARM_INFO.lat},${FARM_INFO.lng}&hl=en&z=16&output=embed`}
                  width="100%"
                  height="100%"
                  style={{ border: 0, minHeight: "480px" }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Zahid & Sons Cattle Farm Location"
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      <BrandFooter />

      <OrderModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </SmoothScrollProvider>
  );
}
