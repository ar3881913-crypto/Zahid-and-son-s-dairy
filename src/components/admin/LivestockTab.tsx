"use client";

import { useState } from "react";
import { HeartPulse, Plus, Trash2, X } from "lucide-react";
import { LIVESTOCK_CATEGORIES } from "@/lib/data";
import { useFarm } from "@/lib/farm-context";
import { normalizeImageSrc } from "@/lib/format";

export function LivestockTab() {
  const { db, addLivestock, deleteLivestock } = useFarm();
  const [modalOpen, setModalOpen] = useState(false);
  const [tag, setTag] = useState("");
  const [breed, setBreed] = useState("");
  const [category, setCategory] = useState(LIVESTOCK_CATEGORIES[0]);
  const [yieldVal, setYieldVal] = useState("");
  const [health, setHealth] = useState("FMD Vaccinated • Dewormed");
  const [image, setImage] = useState("/brahman_cross.jpg");

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setImage(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addLivestock({
      tag: tag.trim(),
      breed: breed.trim(),
      category,
      yield: parseFloat(yieldVal) || 0,
      health: health.trim() || "Vaccinated",
      image,
    });
    setTag("");
    setBreed("");
    setYieldVal("");
    setImage("/brahman_cross.jpg");
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-heading font-extrabold text-sm text-slate-900">
            Livestock Registry ({db.livestock.length} Animals)
          </h3>
          <p className="text-xs text-slate-500">
            Changes here sync live with the public Cattle Showcase on the homepage.
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="btn-pill-green px-4 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 shadow-sm cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Register New Animal
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {db.livestock.map((c) => (
          <div
            key={c.id}
            className="bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-sm hover-lift flex flex-col justify-between group"
          >
            <div className="h-56 overflow-hidden relative bg-slate-50">
              <img
                src={normalizeImageSrc(c.image)}
                alt={c.breed}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <span className="absolute top-3 left-3 bg-farm-900 text-white font-mono font-bold text-xs px-2.5 py-1 rounded-full shadow">
                {c.tag}
              </span>
              <span className="absolute top-3 right-3 bg-emerald-700 text-white font-bold text-[10px] px-2.5 py-1 rounded-full shadow">
                {c.category}
              </span>
            </div>
            <div className="p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-heading font-extrabold text-base text-slate-900">
                  {c.breed}
                </h4>
                <span className="font-bold text-farm-800 text-sm whitespace-nowrap">
                  {c.yield > 0 ? `${c.yield} L/d` : "Milking"}
                </span>
              </div>
              <div className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100 flex items-center gap-2">
                <HeartPulse className="w-4 h-4 text-farm-600 flex-shrink-0" />
                <span>{c.health}</span>
              </div>
              <div className="flex justify-end pt-1">
                <button
                  onClick={() => {
                    if (window.confirm(`Remove ${c.tag} from registry?`)) {
                      deleteLivestock(c.id);
                    }
                  }}
                  className="text-rose-500 hover:text-rose-700 text-xs flex items-center gap-1 font-semibold cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Remove
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {modalOpen ? (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="font-heading font-bold text-base text-slate-900">
                Register New Livestock Animal
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Ear Tag ID
                  </label>
                  <input
                    type="text"
                    required
                    value={tag}
                    onChange={(e) => setTag(e.target.value)}
                    placeholder="e.g. ZS-DC03"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Breed Name
                  </label>
                  <input
                    type="text"
                    required
                    value={breed}
                    onChange={(e) => setBreed(e.target.value)}
                    placeholder="Desi Cross / Brahman Cross"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
                  >
                    {LIVESTOCK_CATEGORIES.map((cat) => (
                      <option key={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Daily Yield (L)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    value={yieldVal}
                    onChange={(e) => setYieldVal(e.target.value)}
                    placeholder="e.g. 22"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Vaccination &amp; Health Status
                </label>
                <input
                  type="text"
                  value={health}
                  onChange={(e) => setHealth(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Photo (Optional upload or preset)
                </label>
                <div className="flex items-center gap-2">
                  <select
                    value={image.startsWith("data:") ? "custom" : image}
                    onChange={(e) => {
                      if (e.target.value !== "custom") setImage(e.target.value);
                    }}
                    className="flex-1 px-3 py-2 text-xs rounded-xl border border-slate-300"
                  >
                    <option value="/brahman_cross.jpg">Brahman Cross Photo</option>
                    <option value="/desi_cross.jpg">Desi Cross Photo</option>
                    {image.startsWith("data:") ? (
                      <option value="custom">Uploaded Custom Photo</option>
                    ) : null}
                  </select>
                  <label className="btn-pill-outline px-3 py-2 rounded-xl text-xs font-bold cursor-pointer">
                    Upload
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
              <button
                type="submit"
                className="btn-pill-green w-full font-bold py-2.5 rounded-xl text-xs shadow cursor-pointer"
              >
                Save Animal Record
              </button>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
