"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { getOrders, getExpenses, getCustomers, getDashboardStats } from "@/lib/db";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Customer, Order, Expense, DashboardStats } from "@/types";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  FileText,
  Wallet,
  UserPlus,
  Loader2,
  ArrowRight,
} from "lucide-react";
import { motion } from "framer-motion";

const statusColors: Record<string, string> = {
  Draft: "bg-neutral-100 text-neutral-600 border border-neutral-200",
  Quoted: "bg-black text-white",
  Paid: "bg-red-800 text-white",
  Cancelled: "bg-white text-red-800 border border-red-800",
};

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    totalRevenue: 0,
    totalExpenses: 0,
    netProfit: 0,
  });
  const [orders, setOrders] = useState<Order[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchAll() {
      try {
        const [statsData, ordersData, expensesData, customersData] =
          await Promise.all([
            getDashboardStats(),
            getOrders(),
            getExpenses(),
            getCustomers(),
          ]);
        setStats(statsData);
        setOrders(ordersData);
        setExpenses(expensesData);
        setCustomers(customersData);
      } catch (err) {
        console.error("Dashboard fetch failed:", err);
      } finally {
        setIsLoading(false);
      }
    }
    fetchAll();
  }, []);

  function getCustomerName(customerId: string): string {
    const c = customers.find((cust) => cust.id === customerId);
    return c ? c.company : customerId;
  }

  // Get the 5 most recent orders (sorted by dateIssued)
  const recentOrders = [...orders]
    .sort((a, b) => {
      const dateA = a.dateIssued instanceof Date ? a.dateIssued.getTime() : 0;
      const dateB = b.dateIssued instanceof Date ? b.dateIssued.getTime() : 0;
      return dateB - dateA;
    })
    .slice(0, 5);

  // Get the 5 most recent expenses (sorted by date)
  const recentExpenses = [...expenses]
    .sort((a, b) => {
      const dateA = a.date instanceof Date ? a.date.getTime() : 0;
      const dateB = b.date instanceof Date ? b.date.getTime() : 0;
      return dateB - dateA;
    })
    .slice(0, 5);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[500px]">
        <Loader2 size={36} className="animate-spin text-neutral-400" />
      </div>
    );
  }

  const profitIsPositive = stats.netProfit >= 0;

  return (
    <div className="max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-black">Dashboard</h1>
        <p className="text-sm text-neutral-500 mt-1">
          Business overview for RZ Mega Resources
        </p>
      </div>

      {/* Financial Overview Cards */}
      <motion.div 
        className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8"
        initial="hidden"
        animate="show"
        variants={{
          hidden: { opacity: 0 },
          show: { opacity: 1, transition: { staggerChildren: 0.15 } }
        }}
      >
        {/* Total Sales */}
        <motion.div variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } }}} className="bg-white rounded-2xl shadow-sm border border-neutral-200 p-6">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-neutral-500 uppercase tracking-wide">
              Total Sales
            </span>
            <div className="bg-black text-white p-2 rounded-lg">
              <TrendingUp size={18} />
            </div>
          </div>
          <p className="text-2xl font-bold text-black">
            {formatCurrency(stats.totalRevenue)}
          </p>
          <p className="text-xs text-neutral-400 mt-1">
            From {orders.filter((o) => o.status === "Paid").length} paid orders
          </p>
        </motion.div>

        {/* Total Expenses */}
        <motion.div variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } }}} className="bg-white rounded-2xl shadow-sm border border-neutral-200 p-6">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-neutral-500 uppercase tracking-wide">
              Total Expenses
            </span>
            <div className="bg-neutral-100 text-black p-2 rounded-lg">
              <TrendingDown size={18} />
            </div>
          </div>
          <p className="text-2xl font-bold text-black">
            {formatCurrency(stats.totalExpenses)}
          </p>
          <p className="text-xs text-neutral-400 mt-1">
            Across {expenses.length} recorded expenses
          </p>
        </motion.div>

        {/* Net Profit */}
        <motion.div
          variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } }}}
          className={`rounded-2xl shadow-sm border p-6 ${
            profitIsPositive
              ? "bg-white border-black"
              : "bg-red-900/5 border-red-900/30"
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-neutral-500 uppercase tracking-wide">
              Net Profit
            </span>
            <div
              className={`p-2 rounded-lg ${
                profitIsPositive
                  ? "bg-red-800 text-white"
                  : "bg-white text-red-800 border border-red-800"
              }`}
            >
              <DollarSign size={18} />
            </div>
          </div>
          <p
            className={`text-2xl font-bold ${
              profitIsPositive ? "text-red-800" : "text-red-800"
            }`}
          >
            {formatCurrency(Math.abs(stats.netProfit))}
          </p>
          <p className="text-xs text-neutral-400 mt-1">
            {profitIsPositive ? "Healthy cash flow" : "Loss registered"}
          </p>
        </motion.div>
      </motion.div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left Column: Tables */}
        <div className="xl:col-span-2 space-y-6">
          {/* Recent Orders */}
          <div className="bg-white rounded-2xl shadow-sm border border-neutral-200 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200">
              <h2 className="text-lg font-semibold text-black">
                Recent Orders
              </h2>
              <Link
                href="/orders"
                className="flex items-center gap-1 text-sm text-red-800 hover:text-red-900 font-medium transition"
              >
                View All
                <ArrowRight size={14} />
              </Link>
            </div>
            {recentOrders.length === 0 ? (
              <div className="text-center py-10 text-neutral-400">
                <FileText size={36} className="mx-auto mb-2 opacity-40" />
                <p className="text-sm">No orders yet</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-neutral-50 text-neutral-500 uppercase text-xs border-b border-neutral-200">
                    <tr>
                      <th className="px-6 py-3 font-medium">Customer</th>
                      <th className="px-6 py-3 font-medium">Date</th>
                      <th className="px-6 py-3 font-medium">Total</th>
                      <th className="px-6 py-3 font-medium">Status</th>
                    </tr>
                  </thead>
                  <motion.tbody 
                    initial="hidden"
                    animate="show"
                    variants={{
                      hidden: { opacity: 0 },
                      show: { opacity: 1, transition: { staggerChildren: 0.15 } }
                    }}
                    className="divide-y divide-neutral-100"
                  >
                    {recentOrders.map((order) => (
                      <motion.tr
                        variants={{ hidden: { opacity: 0, x: -20 }, show: { opacity: 1, x: 0, transition: { duration: 0.5, ease: "easeOut" } }}}
                        key={order.id}
                        className="hover:bg-neutral-50/80 transition"
                      >
                        <td className="px-6 py-3.5 font-medium text-black">
                          {getCustomerName(order.customerId)}
                        </td>
                        <td className="px-6 py-3.5 text-neutral-500">
                          {order.dateIssued
                            ? formatDate(order.dateIssued)
                            : "—"}
                        </td>
                        <td className="px-6 py-3.5 font-semibold text-black">
                          {formatCurrency(order.grandTotal)}
                        </td>
                        <td className="px-6 py-3.5">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              statusColors[order.status] ||
                              "bg-neutral-100 text-neutral-600"
                            }`}
                          >
                            {order.status}
                          </span>
                        </td>
                      </motion.tr>
                    ))}
                  </motion.tbody>
                </table>
              </div>
            )}
          </div>

          {/* Recent Expenses */}
          <div className="bg-white rounded-2xl shadow-sm border border-neutral-200 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200">
              <h2 className="text-lg font-semibold text-black">
                Recent Expenses
              </h2>
              <Link
                href="/expenses"
                className="flex items-center gap-1 text-sm text-red-800 hover:text-red-900 font-medium transition"
              >
                View All
                <ArrowRight size={14} />
              </Link>
            </div>
            {recentExpenses.length === 0 ? (
              <div className="text-center py-10 text-neutral-400">
                <Wallet size={36} className="mx-auto mb-2 opacity-40" />
                <p className="text-sm">No expenses recorded</p>
              </div>
            ) : (
              <motion.div 
                initial="hidden"
                animate="show"
                variants={{
                  hidden: { opacity: 0 },
                  show: { opacity: 1, transition: { staggerChildren: 0.15 } }
                }}
                className="divide-y divide-neutral-100"
              >
                {recentExpenses.map((exp) => (
                  <motion.div
                    variants={{ hidden: { opacity: 0, x: -20 }, show: { opacity: 1, x: 0, transition: { duration: 0.5, ease: "easeOut" } }}}
                    key={exp.id}
                    className="flex items-center justify-between px-6 py-3.5 hover:bg-neutral-50/80 transition"
                  >
                    <div>
                      <p className="text-sm font-medium text-black">
                        {exp.description}
                      </p>
                      <p className="text-xs text-neutral-400 mt-0.5">
                        {exp.category} •{" "}
                        {exp.date ? formatDate(exp.date) : "—"}
                      </p>
                    </div>
                    <span className="text-sm font-semibold text-red-800">
                      -{formatCurrency(exp.amount)}
                    </span>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </div>
        </div>

        {/* Right Column: Quick Actions */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-neutral-200 p-6">
            <h2 className="text-lg font-semibold text-black mb-4">
              Quick Actions
            </h2>
            <div className="space-y-3">
              <Link
                href="/orders"
                className="flex items-center gap-3 w-full px-4 py-3 rounded-xl bg-black hover:bg-neutral-800 text-white font-medium text-sm transition"
              >
                <FileText size={18} />
                + New Order
              </Link>
              <Link
                href="/expenses"
                className="flex items-center gap-3 w-full px-4 py-3 rounded-xl bg-red-900/10 hover:bg-red-900/20 text-red-900 font-medium text-sm transition"
              >
                <Wallet size={18} />
                + New Expense
              </Link>
              <Link
                href="/customers"
                className="flex items-center gap-3 w-full px-4 py-3 rounded-xl border border-neutral-200 hover:bg-neutral-50 text-black font-medium text-sm transition"
              >
                <UserPlus size={18} />
                + Add Customer
              </Link>
            </div>
          </div>

          {/* Business Summary */}
          <div className="bg-white rounded-2xl shadow-sm border border-neutral-200 p-6">
            <h2 className="text-lg font-semibold text-black mb-4">
              Business Summary
            </h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-neutral-600">
                <span>Total Customers</span>
                <span className="font-semibold text-black">
                  {customers.length}
                </span>
              </div>
              <div className="flex justify-between text-neutral-600">
                <span>Total Orders</span>
                <span className="font-semibold text-black">
                  {orders.length}
                </span>
              </div>
              <div className="flex justify-between text-neutral-600">
                <span>Paid Orders</span>
                <span className="font-semibold text-red-800">
                  {orders.filter((o) => o.status === "Paid").length}
                </span>
              </div>
              <div className="flex justify-between text-neutral-600">
                <span>Pending Quotations</span>
                <span className="font-semibold text-black">
                  {orders.filter((o) => o.status === "Quoted").length}
                </span>
              </div>
              <div className="flex justify-between text-neutral-600">
                <span>Draft Orders</span>
                <span className="font-semibold text-neutral-400">
                  {orders.filter((o) => o.status === "Draft").length}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
