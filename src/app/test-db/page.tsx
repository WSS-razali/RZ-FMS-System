"use client";

import { useState } from "react";
import { addCustomer, getCustomers } from "@/lib/db";
import type { Customer } from "@/types";

export default function TestDBPage() {
  const [status, setStatus] = useState<string>("");
  const [customers, setCustomers] = useState<Customer[]>([]);

  async function runTest() {
    try {
      setStatus("Testing connection...");

      await addCustomer({
        name: "Test User",
        company: "RZ Mega Test",
        email: "test@example.com",
        phone: "123456789",
        address: "Test Address",
      });

      const result = await getCustomers();
      setCustomers(result);

      setStatus("Success! Database is connected.");
    } catch (error) {
      console.error("Database test failed:", error);
      setStatus("Error: " + (error as Error).message);
    }
  }

  return (
    <div style={{ padding: "2rem", fontFamily: "monospace" }}>
      <h1>Firestore Connection Test</h1>
      <button
        onClick={runTest}
        style={{
          padding: "0.75rem 1.5rem",
          fontSize: "1rem",
          cursor: "pointer",
          marginTop: "1rem",
        }}
      >
        Test Database Connection
      </button>
      {status && (
        <p style={{ marginTop: "1rem", fontWeight: "bold" }}>{status}</p>
      )}
      {customers.length > 0 && (
        <pre style={{ marginTop: "1rem", background: "#f4f4f4", padding: "1rem" }}>
          {JSON.stringify(customers, null, 2)}
        </pre>
      )}
    </div>
  );
}
