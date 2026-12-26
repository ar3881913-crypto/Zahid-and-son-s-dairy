import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Dashboard | Zahid & Sons Cattle Farm",
  description: "Private management dashboard for milk logs, ledgers, expenses, livestock, and inventory.",
};

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
