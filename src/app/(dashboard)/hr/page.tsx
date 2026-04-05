"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { employeeSchema } from "@/lib/validations";
import { createSystemUserAuth } from "@/lib/backend-utils";
import { addEmployee, getEmployees } from "@/lib/db";
import type { Employee } from "@/types";
import { UserCheck, Plus, Loader2 } from "lucide-react";
import { z } from "zod";

type EmployeeFormData = z.infer<typeof employeeSchema>;

export default function HRPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EmployeeFormData>({
    resolver: zodResolver(employeeSchema),
  });

  async function fetchEmployees() {
    try {
      const data = await getEmployees();
      setEmployees(data);
    } catch (err) {
      console.error("Failed to fetch employees:", err);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    fetchEmployees();
  }, []);

  async function onSubmit(data: EmployeeFormData) {
    setIsSubmitting(true);
    setSuccessMsg("");
    setErrorMsg("");

    try {
      // Step 1: Create Firebase Auth account via secondary app
      await createSystemUserAuth(data.email, data.password);

      // Step 2: Save employee details to Firestore
      await addEmployee({
        fullName: data.fullName,
        workerId: data.workerId,
        position: data.position,
        email: data.email,
        role: data.role,
      });

      setSuccessMsg(`Staff account for "${data.fullName}" created successfully!`);
      reset();
      await fetchEmployees();
    } catch (err) {
      console.error("Failed to create staff account:", err);
      setErrorMsg("Failed to create staff account. " + (err as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <div className="bg-black text-white p-2.5 rounded-xl">
          <UserCheck size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-black">HR Management</h1>
          <p className="text-sm text-neutral-500">Create and manage staff accounts</p>
        </div>
      </div>

      {/* Add New Staff Form */}
      <div className="bg-white rounded-2xl shadow-sm border border-neutral-200 p-6 mb-8">
        <h2 className="text-lg font-semibold text-black mb-5 flex items-center gap-2">
          <Plus size={18} />
          Add New Staff
        </h2>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Full Name */}
            <div>
              <label className="block text-sm font-medium text-neutral-600 mb-1.5">
                Full Name
              </label>
              <input
                {...register("fullName")}
                placeholder="e.g. Ahmad bin Ali"
                className="w-full px-4 py-2.5 rounded-lg border border-neutral-300 bg-white text-black placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-red-900 focus:border-red-900 transition"
              />
              {errors.fullName && (
                <p className="text-red-900/80 text-xs mt-1">{errors.fullName.message}</p>
              )}
            </div>

            {/* Worker ID — This is the staff login identifier */}
            <div>
              <label className="block text-sm font-medium text-neutral-600 mb-1.5">
                Worker ID <span className="text-xs text-neutral-400">(used for login)</span>
              </label>
              <input
                {...register("workerId")}
                placeholder="e.g. RZ001"
                className="w-full px-4 py-2.5 rounded-lg border border-neutral-300 bg-white text-black placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-red-900 focus:border-red-900 transition"
              />
              {errors.workerId && (
                <p className="text-red-900/80 text-xs mt-1">{errors.workerId.message}</p>
              )}
            </div>

            {/* Position */}
            <div>
              <label className="block text-sm font-medium text-neutral-600 mb-1.5">
                Position
              </label>
              <input
                {...register("position")}
                placeholder="e.g. Sales Executive"
                className="w-full px-4 py-2.5 rounded-lg border border-neutral-300 bg-white text-black placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-red-900 focus:border-red-900 transition"
              />
              {errors.position && (
                <p className="text-red-900/80 text-xs mt-1">{errors.position.message}</p>
              )}
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-neutral-600 mb-1.5">
                Email
              </label>
              <input
                {...register("email")}
                type="email"
                placeholder="e.g. ahmad@rzmega.com"
                className="w-full px-4 py-2.5 rounded-lg border border-neutral-300 bg-white text-black placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-red-900 focus:border-red-900 transition"
              />
              {errors.email && (
                <p className="text-red-900/80 text-xs mt-1">{errors.email.message}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-neutral-600 mb-1.5">
                Password
              </label>
              <input
                {...register("password")}
                type="password"
                placeholder="Minimum 6 characters"
                className="w-full px-4 py-2.5 rounded-lg border border-neutral-300 bg-white text-black placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-red-900 focus:border-red-900 transition"
              />
              {errors.password && (
                <p className="text-red-900/80 text-xs mt-1">{errors.password.message}</p>
              )}
            </div>

            {/* Role */}
            <div>
              <label className="block text-sm font-medium text-neutral-600 mb-1.5">
                Role
              </label>
              <select
                {...register("role")}
                className="w-full px-4 py-2.5 rounded-lg border border-neutral-300 bg-white text-black focus:outline-none focus:ring-2 focus:ring-red-900 focus:border-red-900 transition"
              >
                <option value="">Select a role</option>
                <option value="Executive">Executive</option>
                <option value="HR">HR</option>
                <option value="Staff">Staff</option>
              </select>
              {errors.role && (
                <p className="text-red-900/80 text-xs mt-1">{errors.role.message}</p>
              )}
            </div>
          </div>

          {/* Messages */}
          {successMsg && (
            <div className="bg-neutral-100 border border-neutral-200 text-black text-sm rounded-lg px-4 py-3">
              {successMsg}
            </div>
          )}
          {errorMsg && (
            <div className="bg-red-900/10 border border-red-900/20 text-red-900 text-sm rounded-lg px-4 py-3">
              {errorMsg}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex items-center gap-2 px-6 py-2.5 bg-red-800 hover:bg-red-900 disabled:bg-neutral-400 text-white font-medium rounded-lg transition focus:outline-none focus:ring-2 focus:ring-red-900 focus:ring-offset-2"
          >
            {isSubmitting ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <Plus size={16} />
                Create Staff Account
              </>
            )}
          </button>
        </form>
      </div>

      {/* Employees Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-neutral-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-neutral-200">
          <h2 className="text-lg font-semibold text-black">
            Staff Directory ({employees.length})
          </h2>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 size={24} className="animate-spin text-neutral-400" />
          </div>
        ) : employees.length === 0 ? (
          <div className="text-center py-12 text-neutral-400">
            <UserCheck size={40} className="mx-auto mb-3 opacity-50" />
            <p>No staff accounts yet. Add your first employee above.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-neutral-50 text-neutral-500 uppercase text-xs">
                <tr>
                  <th className="px-6 py-3 font-medium">Worker ID</th>
                  <th className="px-6 py-3 font-medium">Name</th>
                  <th className="px-6 py-3 font-medium">Position</th>
                  <th className="px-6 py-3 font-medium">Email</th>
                  <th className="px-6 py-3 font-medium">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {employees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-neutral-50 transition">
                    <td className="px-6 py-4 font-mono font-semibold text-red-800">
                      {emp.workerId}
                    </td>
                    <td className="px-6 py-4 font-medium text-black">
                      {emp.fullName}
                    </td>
                    <td className="px-6 py-4 text-neutral-600">{emp.position}</td>
                    <td className="px-6 py-4 text-neutral-600">{emp.email}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          emp.role === "Executive"
                            ? "bg-black text-white"
                            : emp.role === "HR"
                            ? "bg-red-800 text-white"
                            : "bg-white text-black border border-neutral-300"
                        }`}
                      >
                        {emp.role}
                      </span>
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
