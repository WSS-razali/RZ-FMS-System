export interface Customer {
  id: string;
  name: string;
  company: string;
  phone: string;
  email: string;
  address: string;
  createdAt: Date;
}

export interface OrderItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface Order {
  id: string;
  customerId: string;
  status: 'Draft' | 'Quoted' | 'Partially Paid' | 'Paid' | 'Cancelled';
  items: OrderItem[];
  subtotal: number;
  discount: number;
  shippingCost?: number;
  grandTotal: number;
  deposit?: number;
  dateIssued: Date;
  datePaid?: Date;
}

export interface Expense {
  id: string;
  description: string;
  amount: number;
  category: string;
  receiptImageUrl?: string;
  date: Date;
}

export interface DashboardStats {
  totalRevenue: number;
  totalExpenses: number;
  netProfit: number;
}

export interface Employee {
  id: string;
  fullName: string;
  workerId: string;
  position: string;
  email: string;
  role: 'Executive' | 'HR' | 'Staff';
  createdAt: Date;
}
