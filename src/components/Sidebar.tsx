"use client";

import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { logoutAdmin } from "@/lib/backend-utils";
import {
  LayoutDashboard,
  Users,
  FileText,
  Wallet,
  UserCheck,
  LogOut,
  Menu,
  X,
} from "lucide-react";

import { useAuth } from "@/lib/auth-context";

const navLinks = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/customers", label: "Customers", icon: Users },
  { href: "/orders", label: "Orders", icon: FileText },
  { href: "/expenses", label: "Expenses", icon: Wallet },
  { href: "/hr", label: "HR Management", icon: UserCheck },
];

export default function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { role, isLoading, user } = useAuth();

  async function handleLogout() {
    await logoutAdmin();
    router.push("/login");
  }

  return (
    <>
      {/* Mobile Toggle Button */}
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="fixed top-4 left-4 z-50 lg:hidden bg-black text-white p-2 rounded-lg shadow-lg border border-white/10"
        aria-label="Toggle menu"
      >
        {mobileOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Overlay for mobile */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 z-40 h-screen w-64 bg-black border-r border-red-900/30 text-white
          flex flex-col transition-transform duration-300 ease-in-out
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0 lg:sticky lg:top-0 lg:z-40
        `}
      >
        {/* Brand */}
        <div className="px-6 py-6 border-b border-red-900/30">
          <h2 className="text-lg font-bold tracking-tight text-white uppercase flex items-center gap-1.5 whitespace-nowrap">
            <span className="text-red-700">RZ</span> MEGA RESOURCES
          </h2>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navLinks
            .filter((link) => {
              if (isLoading) return true; // Show all while loading briefly
              if (!role) return false;    // Hide all if no role

              if (role === "Executive") return true; 
              if (role === "HR") return link.label === "HR Management";
              if (role === "Staff") return link.label !== "HR Management";

              return false; // Fallback
            })
            .map(({ href, label, icon: Icon }) => {
            const isActive = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileOpen(false)}
                className={`
                  flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition
                  ${
                    isActive
                      ? "bg-red-800 text-white shadow-md"
                      : "text-white/70 hover:bg-neutral-900 hover:text-white"
                  }
                `}
              >
                <Icon size={18} />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="px-3 py-4 border-t border-red-900/30">
          {!isLoading && user && (
            <div className="px-3 mb-4 border-b border-white/10 pb-4">
              <p className="text-xs font-semibold text-red-600 uppercase tracking-wider">{role}</p>
              <p className="text-sm text-white/70 truncate">{user.email}</p>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-white/70 hover:bg-red-900/40 hover:text-white transition"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
