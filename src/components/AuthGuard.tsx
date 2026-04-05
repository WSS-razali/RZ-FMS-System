"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { Loader2 } from "lucide-react";

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, role, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isLoading) {
      if (!user && pathname !== "/") {
        router.push("/");
      } else if (user && role === "HR" && pathname === "/dashboard") {
        // HR users shouldn't see the main business dashboard
        router.push("/hr");
      }
    }
  }, [isLoading, user, role, pathname, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-neutral-50">
        <Loader2 className="animate-spin text-red-800 mb-4" size={48} />
        <p className="text-neutral-500 font-medium">Checking authentication...</p>
      </div>
    );
  }

  if (!user && pathname !== "/") {
    return null; // Don't render anything while redirecting
  }

  return <>{children}</>;
}
