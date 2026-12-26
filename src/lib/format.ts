import type { CustomerRecord, MilkLog } from "@/types/farm";
import { FARM_INFO } from "@/lib/data";

export function formatRs(amount: number): string {
  return `Rs. ${Math.round(Number(amount) || 0).toLocaleString("en-US")}`;
}

export function normalizeImageSrc(src: string | undefined, fallback = "/brahman_cross.jpg"): string {
  if (!src) return fallback;
  if (
    src.startsWith("/") ||
    src.startsWith("http://") ||
    src.startsWith("https://") ||
    src.startsWith("data:")
  ) {
    return src;
  }
  return `/${src}`;
}

export function getTodayISO(): string {
  return new Date().toISOString().split("T")[0];
}

export function getCurrentMonthISO(): string {
  return new Date().toISOString().slice(0, 7);
}

export function downloadFile(content: string, fileName: string, contentType: string): void {
  const a = document.createElement("a");
  const file = new Blob([content], { type: contentType });
  a.href = URL.createObjectURL(file);
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(a.href);
}

export function exportMilkLogsCSV(logs: MilkLog[]): void {
  let csv = "Date,Morning Liters,Evening Liters,Total Liters,Incharge,Remarks\n";
  for (const m of logs) {
    const inc = (m.incharge || "").replace(/"/g, '""');
    const rem = (m.remarks || "").replace(/"/g, '""');
    csv += `"${m.date}",${m.morning},${m.evening},${m.total},"${inc}","${rem}"\n`;
  }
  downloadFile(csv, "zahid_sons_milk_records.csv", "text/csv");
}

export function buildCustomerWhatsAppUrl(c: CustomerRecord): string {
  const text =
    `*ZAHID %26 SONS CATTLE FARM - BILL SLIP*%0A` +
    `---------------------------------------%0A` +
    `*Customer:* ${encodeURIComponent(c.name)}%0A` +
    `*Month:* ${encodeURIComponent(c.month)}%0A` +
    `*Total Liters:* ${c.liters} Liters%0A` +
    `*Rate:* Rs. ${c.rate} / L%0A` +
    `*Total Bill:* ${encodeURIComponent(formatRs(c.totalBill))}%0A` +
    `*Paid:* ${encodeURIComponent(formatRs(c.paid))}%0A` +
    `*Balance Due:* ${encodeURIComponent(formatRs(c.balance))}%0A` +
    `---------------------------------------%0A` +
    `Thank you! ${encodeURIComponent(FARM_INFO.name)}, Chak 46 F%0A` +
    `Contact: 0301-3412751`;

  const digits = (c.phone || "").replace(/[^0-9]/g, "");
  const normalized = digits.length >= 10 ? (digits.startsWith("0") ? digits.slice(1) : digits) : FARM_INFO.whatsappNumber.slice(2);
  const fullNumber = normalized.startsWith("92") ? normalized : `92${normalized}`;
  return `https://wa.me/${fullNumber}?text=${text}`;
}

export async function sha256Hex(input: string): Promise<string> {
  if (typeof window !== "undefined" && window.crypto?.subtle) {
    const encoded = new TextEncoder().encode(input);
    const buffer = await window.crypto.subtle.digest("SHA-256", encoded);
    return Array.from(new Uint8Array(buffer))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  // Simple fallback hash for non-secure HTTP contexts
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash |= 0;
  }
  return `fb_${Math.abs(hash).toString(16)}`;
}
