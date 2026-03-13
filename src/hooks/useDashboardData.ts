"use client";

import { useState, useEffect, useCallback } from "react";
import { getCustomers, getOrders, getExpenses, getDashboardStats } from "@/lib/db";
import type { Customer, Order, Expense, DashboardStats } from "@/types";

export default function useDashboardData() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    totalRevenue: 0,
    totalExpenses: 0,
    netProfit: 0,
  });
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const [
        customersData,
        ordersData,
        expensesData,
        statsData,
      ] = await Promise.all([
        getCustomers(),
        getOrders(),
        getExpenses(),
        getDashboardStats(),
      ]);

      setCustomers(customersData);
      setOrders(ordersData);
      setExpenses(expensesData);
      setStats(statsData);
    } catch (err) {
      console.error("Failed to fetch dashboard data:", err);
      setError((err as Error).message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { customers, orders, expenses, stats, isLoading, error, refetch: fetchData };
}
