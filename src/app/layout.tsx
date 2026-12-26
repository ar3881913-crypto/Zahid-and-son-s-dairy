import type { Metadata } from "next";
import { Outfit, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { FarmProvider } from "@/lib/farm-context";
import { ToastModal } from "@/components/ToastModal";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
});

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800", "900"],
  variable: "--font-outfit",
});

export const metadata: Metadata = {
  title: "Zahid & Sons Cattle Farm - Healthy Cattle, Prosperous Farming",
  description:
    "Official dairy farm portal of Zahid & Sons Cattle Farm at Chak 46 F, Punjab. Fresh Desi Cross & Brahman Cross milk, hi-tech nutrition, and full management dashboard.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${outfit.variable}`}
      suppressHydrationWarning
    >
      <body className="selection:bg-farm-600 selection:text-white antialiased">
        <FarmProvider>
          {children}
          <ToastModal />
        </FarmProvider>
      </body>
    </html>
  );
}
