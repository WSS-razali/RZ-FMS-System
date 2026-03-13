"use client";

import dynamic from "next/dynamic";
import type { Order, Customer } from "@/types";
import { FileDown, Loader2 } from "lucide-react";

// Dynamically import react-pdf to avoid SSR issues in Next.js
const PDFDownloadLink = dynamic(
  () => import("@react-pdf/renderer").then((mod) => mod.PDFDownloadLink),
  { ssr: false, loading: () => <ButtonShell label="Preparing..." /> }
);

const QuotationDocument = dynamic(
  () =>
    import("./DocumentTemplates").then((mod) => ({
      default: mod.QuotationDocument,
    })),
  { ssr: false }
);

const ReceiptDocument = dynamic(
  () =>
    import("./DocumentTemplates").then((mod) => ({
      default: mod.ReceiptDocument,
    })),
  { ssr: false }
);

interface DownloadButtonProps {
  order: Order;
  customer: Customer;
}

function ButtonShell({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-blue-600 text-white opacity-70 cursor-wait">
      <Loader2 size={14} className="animate-spin" />
      {label}
    </span>
  );
}

export default function DownloadButton({ order, customer }: DownloadButtonProps) {
  const isPaid = order.status === "Paid";
  const docType = isPaid ? "Receipt" : "Quotation";
  const fileName = `RZ_${docType}_${order.id}.pdf`;

  const DocComponent = isPaid ? ReceiptDocument : QuotationDocument;

  return (
    <PDFDownloadLink
      document={<DocComponent order={order} customer={customer} />}
      fileName={fileName}
    >
      {({ loading }) =>
        loading ? (
          <span className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-blue-600 text-white opacity-70 cursor-wait">
            <Loader2 size={14} className="animate-spin" />
            Generating...
          </span>
        ) : (
          <span className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white cursor-pointer transition">
            <FileDown size={14} />
            {docType}
          </span>
        )
      }
    </PDFDownloadLink>
  );
}
