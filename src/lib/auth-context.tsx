"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, User } from "firebase/auth";
import { collection, query, where, getDocs, limit } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

export type Role = "Executive" | "HR" | "Staff" | null;

interface AuthContextType {
  user: User | null;
  role: Role;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  role: null,
  isLoading: true,
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<Role>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        // Determine role
        if (currentUser.email === "rzmegaresources@gmail.com") {
          setRole("HR");
        } else if (currentUser.email) {
          try {
            const q = query(
              collection(db, "employees"),
              where("email", "==", currentUser.email),
              limit(1)
            );
            const snapshot = await getDocs(q);
            if (!snapshot.empty) {
              const empData = snapshot.docs[0].data();
              let empRole = empData.role;
              if (empRole === "Admin") empRole = "Executive"; // Legacy fallback
              setRole(empRole as Role);
            } else {
              setRole("Staff"); // Fallback
            }
          } catch (error) {
            console.error("Failed to fetch user role:", error);
            setRole("Staff");
          }
        }
      } else {
        setUser(null);
        setRole(null);
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={{ user, role, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
