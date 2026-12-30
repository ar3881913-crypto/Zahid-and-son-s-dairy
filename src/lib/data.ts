import type { FarmDatabase, FeedShowcaseItem, ProductItem } from "@/types/farm";

export const STORAGE_KEY = "zahid_farm_master_db_clean_v1";
export const OWNER_PHOTO_KEY = "zahid_owner_custom_photo";
export const ADMIN_PIN_HASH_KEY = "zahid_farm_admin_pin_hash_v1";
export const ADMIN_SESSION_KEY = "zahid_farm_admin_session_v1";
export const ADMIN_EMAILS_KEY = "zahid_farm_admin_emails_v1";
export const ADMIN_ACTIVE_EMAIL_KEY = "zahid_farm_admin_active_email_v1";
export const DEFAULT_ADMIN_PIN = "1234";
export const DEFAULT_ADMIN_EMAILS = [
  "hello.abdlrehman@gmail.com",
  "ar3881913@gmail.com",
];

export const FARM_INFO = {
  name: "Zahid & Sons Cattle Farm",
  shortName: "Zahid & Sons",
  tagline: "Healthy Cattle, Prosperous Farming",
  location: "Chak 46 F, Punjab, Pakistan",
  coordsLabel: "29°45'56.7\"N 72°49'40.6\"E (29.765750, 72.827944)",
  lat: 29.76575,
  lng: 72.827944,
  phoneDisplay: "+92 301 3412751",
  phoneRaw: "03013412751",
  whatsappNumber: "923013412751",
  email: "info@zahidandsonsdairy.com",
  owners: "Hanzla Zahid & Huzaifa Zahid",
  incharges: "Abdulrehman, Ghulam Mustafa",
  specialist: "Javead Hanif",
};

export const EXPENSE_CATEGORIES = [
  "Fodder & Silage",
  "Concentrate Feed",
  "Veterinary & Medicine",
  "Labor & Salaries",
  "Electricity & Fuel",
  "Farm Maintenance",
  "Transport & Delivery",
  "Equipment & Misc",
];

export const INCHARGE_OPTIONS = [
  "Abdulrehman",
  "Ghulam Mustafa",
  "Hanzla Zahid",
  "Huzaifa Zahid",
  "Javead Hanif",
];

export const LIVESTOCK_CATEGORIES = [
  "Milking Cow",
  "Pregnant Heifer",
  "Dry Cow",
  "Calf",
];

export const defaultDatabase: FarmDatabase = {
  milkLogs: [],
  customerLedger: [],
  milkmanLedger: [],
  expenses: [],
  livestock: [
    {
      id: 101,
      tag: "ZS-DC01",
      breed: "Desi Cross Cattle",
      category: "Milking Cow",
      yield: 20,
      health: "FMD Vaccinated • Organic A2 Milk",
      image: "/desi_cross.jpg",
    },
    {
      id: 102,
      tag: "ZS-BC02",
      breed: "Brahman Cross Cattle",
      category: "Milking Cow",
      yield: 24,
      health: "Heat Tolerant • High Butterfat Line",
      image: "/brahman_cross.jpg",
    },
  ],
  inventory: [
    {
      id: 1,
      name: "Hi-Tech Adult Cattle Feed (70-30)",
      unit: "Bags (50kg)",
      current: 0,
      min: 20,
      badge: "High Lactation",
    },
    {
      id: 2,
      name: "Hi-Tech Calf Starter Granules",
      unit: "Bags (25kg)",
      current: 0,
      min: 8,
      badge: "Weaning Feed",
    },
    {
      id: 3,
      name: "Corn Silage Fermented Bales",
      unit: "Bales (65kg)",
      current: 0,
      min: 40,
      badge: "Whole Maize",
    },
    {
      id: 4,
      name: "Fine Wheat Straw Bedding",
      unit: "Maunds",
      current: 0,
      min: 100,
      badge: "Dry Roughage",
    },
    {
      id: 5,
      name: "Mineral & Salt Premix Blocks",
      unit: "Pieces",
      current: 0,
      min: 15,
      badge: "Vitamins & Trace",
    },
  ],
};

export const productsCatalog: ProductItem[] = [
  {
    name: "Fresh Desi Cross Milk",
    desc: "100% natural, unadulterated pure milk from our pedigree Desi Cross cows. Chilled instantly post-milking, rich in natural A2 beta-casein protein.",
    rate: 190,
    unit: "Liter",
    fat: "3.8% - 4.2% Fat (A2 Protein)",
    image:
      "https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=800&q=80",
    badge: "Desi Cross Milk",
  },
  {
    name: "Rich Cream Brahman Cross Milk",
    desc: "Thick, high-nutrition pure milk from our champion Brahman Cross cows. High natural butterfat, rich taste, and thick cream layer.",
    rate: 220,
    unit: "Liter",
    fat: "5.5% - 6.5% Fat (Rich Cream)",
    image:
      "https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=800&q=80",
    badge: "Brahman Cross Milk",
  },
];

export const feedsShowcase: FeedShowcaseItem[] = [
  {
    name: "Hi-Tech Cattle Feed (High Lactation Blend 70-30)",
    tag: "Adult Cow Formula",
    desc: "Specially formulated compound ration rich in bypass protein, calcium, and essential minerals to boost milk yield while preserving body condition score.",
    specs: [
      "Optimized Crude Protein (CP 18%) & Digestible Energy",
      "Enhanced Fat & Solids-Not-Fat (SNF) composition",
      "Enriched with live yeast culture for healthy rumen digestion",
    ],
    image: "/hitech_wanda_42.webp",
  },
  {
    name: "Hi-Tech Calf Starter Granules 44",
    tag: "Early Weaning (0-3 Months)",
    desc: "Premium micro-pelleted feed formulated with high-quality US soybean meal. Recommended feeding begins 15 days after birth for rapid rumen papillae development, robust bone density, and accelerated daily calf growth.",
    specs: [
      "Crude Protein: 20% (High Biological Value)",
      "TDN (Total Digestible Nutrients): 80%",
      "Energy: 2700 Kcal/kg (Formulated with US Soybean Meal)",
      "Halal Certified • Fortified with Organic Zinc & Minerals",
    ],
    image: "/calf_starter.jpg",
  },
];
