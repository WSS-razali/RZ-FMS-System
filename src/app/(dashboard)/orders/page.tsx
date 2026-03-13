"use client";

import { useState, useEffect, useCallback } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { getCustomers, createOrder, getOrders } from "@/lib/db";
import { calculateOrderTotals, formatCurrency, formatDate } from "@/lib/utils";
import type { Customer, Order } from "@/types";
import DownloadButton from "@/components/pdf/DownloadButton";
import {
  FileText,
  Plus,
  Trash2,
  Loader2,
  Search,
  X,
  CheckCircle,
} from "lucide-react";

interface OrderFormData {
  customerId: string;
  status: "Draft" | "Quoted" | "Paid" | "Cancelled";
  discount: number;
  items: {
    description: string;
    quantity: number;
    unitPrice: number;
  }[];
}

const statusColors: Record<string, string> = {
  Draft: "bg-slate-100 text-slate-600",
  Quoted: "bg-amber-100 text-amber-700",
  Paid: "bg-green-100 text-green-700",
  Cancelled: "bg-red-100 text-red-600",
};

export default function OrdersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [filteredCustomers, setFilteredCustomers] = useState<Customer[]>([]);
  const [customerSearch, setCustomerSearch] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedCustomerName, setSelectedCustomerName] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [toast, setToast] = useState("");

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<OrderFormData>({
    defaultValues: {
      customerId: "",
      status: "Draft",
      discount: 0,
      items: [{ description: "", quantity: 1, unitPrice: 0 }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
  });

  const watchedItems = watch("items");
  const watchedDiscount = watch("discount");
  const watchedCustomerId = watch("customerId");

  const totals = calculateOrderTotals(
    (watchedItems || []).map((item, i) => ({
      id: String(i),
      description: item.description || "",
      quantity: Number(item.quantity) || 0,
      unitPrice: Number(item.unitPrice) || 0,
      total: (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0),
    })),
    Number(watchedDiscount) || 0
  );

  useEffect(() => {
    async function load() {
      try {
        const [customersData, ordersData] = await Promise.all([
          getCustomers(),
          getOrders(),
        ]);
        setCustomers(customersData);
        setOrders(ordersData);
      } catch (err) {
        console.error("Failed to load data:", err);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, []);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  }

  const handleCustomerSearch = useCallback(
    (searchTerm: string) => {
      setCustomerSearch(searchTerm);
      if (searchTerm.trim() === "") {
        setFilteredCustomers([]);
        setShowDropdown(false);
        return;
      }
      const filtered = customers.filter(
        (c) =>
          c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          c.company.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredCustomers(filtered);
      setShowDropdown(true);
    },
    [customers]
  );

  function selectCustomer(customer: Customer) {
    setValue("customerId", customer.id);
    setSelectedCustomerName(`${customer.name} — ${customer.company}`);
    setCustomerSearch("");
    setShowDropdown(false);
  }

  // Get customer by ID
  function getCustomerById(customerId: string): Customer | undefined {
    return customers.find((cust) => cust.id === customerId);
  }

  function getCustomerName(customerId: string): string {
    const c = getCustomerById(customerId);
    return c ? `${c.name} (${c.company})` : customerId;
  }

  async function onSubmit(data: OrderFormData) {
    if (!data.customerId) return;
    if (totals.grandTotal <= 0) return;

    setIsSubmitting(true);
    try {
      const orderItems = data.items.map((item, i) => ({
        id: String(i + 1),
        description: item.description,
        quantity: Number(item.quantity),
        unitPrice: Number(item.unitPrice),
        total: Number(item.quantity) * Number(item.unitPrice),
      }));

      const calculated = calculateOrderTotals(orderItems, Number(data.discount));

      await createOrder({
        customerId: data.customerId,
        status: data.status,
        items: orderItems,
        subtotal: calculated.subtotal,
        discount: calculated.discount,
        grandTotal: calculated.grandTotal,
      });

      showToast("Order created successfully!");
      reset();
      setSelectedCustomerName("");
      setShowForm(false);

      // Refresh orders
      const updatedOrders = await getOrders();
      setOrders(updatedOrders);
    } catch (err) {
      console.error("Failed to create order:", err);
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 size={32} className="animate-spin text-slate-400" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Toast */}
      {toast && (
        <div className="fixed top-6 right-6 z-50 flex items-center gap-2 bg-green-600 text-white px-5 py-3 rounded-xl shadow-lg">
          <CheckCircle size={18} />
          <span className="text-sm font-medium">{toast}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div className="flex items-center gap-3">
          <div className="bg-blue-100 text-blue-600 p-2.5 rounded-xl">
            <FileText size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Orders</h1>
            <p className="text-sm text-slate-500">
              {orders.length} order{orders.length !== 1 ? "s" : ""} total
            </p>
          </div>
        </div>

        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <Plus size={16} />
            Create New Order
          </button>
        )}
      </div>

      {/* Create Order Form (Full-width panel) */}
      {showForm && (
        <div className="mb-8 bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
            <h2 className="text-lg font-semibold text-slate-700">
              New Order
            </h2>
            <button
              onClick={() => {
                setShowForm(false);
                reset();
                setSelectedCustomerName("");
              }}
              className="p-1.5 text-slate-400 hover:text-slate-600 transition"
            >
              <X size={18} />
            </button>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
            {/* Customer & Status */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Searchable Customer */}
              <div className="relative">
                <label className="block text-sm font-medium text-slate-600 mb-1.5">
                  Customer <span className="text-red-400">*</span>
                </label>
                {selectedCustomerName ? (
                  <div className="flex items-center justify-between w-full px-4 py-2.5 rounded-lg border border-blue-300 bg-blue-50 text-slate-800">
                    <span className="text-sm font-medium">{selectedCustomerName}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setValue("customerId", "");
                        setSelectedCustomerName("");
                      }}
                      className="text-slate-400 hover:text-red-500 transition"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="relative">
                      <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        value={customerSearch}
                        onChange={(e) => handleCustomerSearch(e.target.value)}
                        onFocus={() => customerSearch && setShowDropdown(true)}
                        placeholder="Search by name or company..."
                        className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 bg-slate-50 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                      />
                    </div>
                    {showDropdown && filteredCustomers.length > 0 && (
                      <ul className="absolute z-20 w-full mt-1 bg-white border border-slate-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                        {filteredCustomers.map((c) => (
                          <li
                            key={c.id}
                            onClick={() => selectCustomer(c)}
                            className="px-4 py-2.5 hover:bg-blue-50 cursor-pointer text-sm text-slate-700 border-b border-slate-100 last:border-0"
                          >
                            <span className="font-medium">{c.name}</span>
                            <span className="text-slate-400"> — {c.company}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                    {showDropdown && filteredCustomers.length === 0 && customerSearch && (
                      <div className="absolute z-20 w-full mt-1 bg-white border border-slate-200 rounded-lg shadow-lg px-4 py-3 text-sm text-slate-400">
                        No customers found
                      </div>
                    )}
                  </>
                )}
                <input type="hidden" {...register("customerId", { required: "Select a customer" })} />
                {errors.customerId && (
                  <p className="text-red-500 text-xs mt-1">{errors.customerId.message}</p>
                )}
              </div>

              {/* Status */}
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1.5">
                  Status
                </label>
                <select
                  {...register("status")}
                  className="w-full px-4 py-2.5 rounded-lg border border-slate-300 bg-slate-50 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                >
                  <option value="Draft">Draft</option>
                  <option value="Quoted">Quoted</option>
                  <option value="Paid">Paid</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
            </div>

            {/* Line Items */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-slate-700 uppercase tracking-wide">
                  Line Items
                </h3>
                <button
                  type="button"
                  onClick={() => append({ description: "", quantity: 1, unitPrice: 0 })}
                  className="flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700 font-medium transition"
                >
                  <Plus size={14} />
                  Add Item
                </button>
              </div>

              <div className="hidden md:grid grid-cols-12 gap-3 px-1 mb-2 text-xs font-medium text-slate-500 uppercase">
                <div className="col-span-5">Description</div>
                <div className="col-span-2">Qty</div>
                <div className="col-span-2">Unit Price (RM)</div>
                <div className="col-span-2 text-right">Row Total</div>
                <div className="col-span-1"></div>
              </div>

              <div className="space-y-2">
                {fields.map((field, index) => {
                  const qty = Number(watchedItems?.[index]?.quantity) || 0;
                  const price = Number(watchedItems?.[index]?.unitPrice) || 0;
                  const rowTotal = qty * price;

                  return (
                    <div
                      key={field.id}
                      className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center bg-slate-50 rounded-lg p-3 md:p-2"
                    >
                      <input
                        {...register(`items.${index}.description`)}
                        placeholder="Item description"
                        className="col-span-1 md:col-span-5 w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-800 text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                      />
                      <input
                        {...register(`items.${index}.quantity`, { valueAsNumber: true })}
                        type="number"
                        min="1"
                        className="col-span-1 md:col-span-2 w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                      />
                      <input
                        {...register(`items.${index}.unitPrice`, { valueAsNumber: true })}
                        type="number"
                        min="0"
                        step="0.01"
                        className="col-span-1 md:col-span-2 w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                      />
                      <div className="col-span-1 md:col-span-2 text-right text-sm font-semibold text-slate-700">
                        {formatCurrency(rowTotal)}
                      </div>
                      <div className="col-span-1 md:col-span-1 flex justify-end">
                        {fields.length > 1 && (
                          <button type="button" onClick={() => remove(index)} className="p-1.5 text-slate-400 hover:text-red-500 transition">
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Totals */}
            <div className="border-t border-slate-200 pt-5">
              <div className="max-w-xs ml-auto space-y-2.5">
                <div className="flex justify-between text-sm text-slate-600">
                  <span>Subtotal</span>
                  <span className="font-medium">{formatCurrency(totals.subtotal)}</span>
                </div>
                <div className="flex justify-between items-center text-sm text-slate-600">
                  <span>Discount (RM)</span>
                  <input
                    {...register("discount", { valueAsNumber: true })}
                    type="number"
                    min="0"
                    step="0.01"
                    className="w-28 px-3 py-1.5 rounded-lg border border-slate-300 bg-slate-50 text-slate-800 text-sm text-right focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                  />
                </div>
                <div className="border-t border-slate-200 pt-2.5">
                  <div className="flex justify-between text-lg font-bold text-slate-800">
                    <span>Grand Total</span>
                    <span className="text-blue-600">{formatCurrency(totals.grandTotal)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Submit */}
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => { setShowForm(false); reset(); setSelectedCustomerName(""); }}
                className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting || !watchedCustomerId || totals.grandTotal <= 0}
                className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-medium rounded-lg transition"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <FileText size={16} />
                    Create Order
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Orders List */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-lg font-semibold text-slate-700">Order History</h2>
        </div>

        {orders.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            <FileText size={44} className="mx-auto mb-3 opacity-40" />
            <p>No orders yet. Create your first order above!</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 uppercase text-xs">
                <tr>
                  <th className="px-6 py-3.5 font-medium">Customer</th>
                  <th className="px-6 py-3.5 font-medium">Items</th>
                  <th className="px-6 py-3.5 font-medium">Total</th>
                  <th className="px-6 py-3.5 font-medium">Status</th>
                  <th className="px-6 py-3.5 font-medium">Date</th>
                  <th className="px-6 py-3.5 font-medium">Download</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50/80 transition">
                    <td className="px-6 py-4 font-medium text-slate-800">
                      {getCustomerName(order.customerId)}
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {order.items.length} item{order.items.length !== 1 ? "s" : ""}
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-800">
                      {formatCurrency(order.grandTotal)}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColors[order.status] || "bg-slate-100 text-slate-600"}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-500">
                      {order.dateIssued ? formatDate(order.dateIssued) : "—"}
                    </td>
                    <td className="px-6 py-4">
                      {getCustomerById(order.customerId) && (
                        <DownloadButton
                          order={order}
                          customer={getCustomerById(order.customerId)!}
                        />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
