export interface MilkLog {
  id: number;
  date: string;
  morning: number;
  evening: number;
  total: number;
  incharge: string;
  remarks: string;
}

export type CustomerStatus = "Paid" | "Partial" | "Unpaid";

export interface CustomerRecord {
  id: number;
  name: string;
  phone: string;
  month: string;
  liters: number;
  rate: number;
  totalBill: number;
  paid: number;
  balance: number;
  status: CustomerStatus;
}

export interface MilkmanRecord {
  id: number;
  date: string;
  name: string;
  liters: number;
  rate: number;
  totalCost: number;
  paid: number;
  balance: number;
  remarks: string;
}

export interface ExpenseRecord {
  id: number;
  date: string;
  category: string;
  amount: number;
  paidBy: string;
  desc: string;
}

export interface LivestockRecord {
  id: number;
  tag: string;
  breed: string;
  category: string;
  yield: number;
  health: string;
  image: string;
}

export interface InventoryItem {
  id: number;
  name: string;
  unit: string;
  current: number;
  min: number;
  badge: string;
}

export interface FarmDatabase {
  milkLogs: MilkLog[];
  customerLedger: CustomerRecord[];
  milkmanLedger: MilkmanRecord[];
  expenses: ExpenseRecord[];
  livestock: LivestockRecord[];
  inventory: InventoryItem[];
}

export interface ProductItem {
  name: string;
  desc: string;
  rate: number;
  unit: string;
  fat: string;
  image: string;
  badge: string;
}

export interface FeedShowcaseItem {
  name: string;
  tag: string;
  desc: string;
  specs: string[];
  image: string;
}

export interface ToastNotice {
  title: string;
  message: string;
  type: "success" | "info" | "error";
}
