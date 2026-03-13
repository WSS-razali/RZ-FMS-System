/* eslint-disable jsx-a11y/alt-text */
import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  Image,
  StyleSheet,
} from "@react-pdf/renderer";
import type { Order, Customer, OrderItem } from "@/types";
import { generateDocReference } from "@/lib/utils";

// ============================================
// HELPERS
// ============================================

function fmtCurrency(amount: number): string {
  return `RM ${amount.toLocaleString("en-MY", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}


// ALL CAPS date format matching template: "14 MARCH 2026"
function fmtDateCaps(date: Date | { toDate?: () => Date } | undefined): string {
  if (!date) return "—";
  const d =
    typeof (date as unknown as { toDate?: () => Date }).toDate === "function"
      ? (date as unknown as { toDate: () => Date }).toDate()
      : (date as Date);
  return d
    .toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
    })
    .toUpperCase();
}

// Extract a sequence number from a Firestore ID for document numbering
function extractSequence(id: string): number {
  const digits = id.replace(/\D/g, "");
  const num = parseInt(digits.slice(-3) || "1", 10);
  return num || 1;
}

function addWorkingDays(startDate: Date, days: number): Date {
  const result = new Date(startDate);
  let added = 0;
  while (added < days) {
    result.setDate(result.getDate() + 1);
    const dayOfWeek = result.getDay();
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      added++;
    }
  }
  return result;
}

function toJsDate(date: Date | { toDate?: () => Date } | undefined): Date {
  if (!date) return new Date();
  if (typeof (date as unknown as { toDate?: () => Date }).toDate === "function") {
    return (date as unknown as { toDate: () => Date }).toDate();
  }
  return date instanceof Date ? date : new Date();
}

// generateDocNumber removed — now using generateDocReference from @/lib/utils

// ============================================
// STYLES
// ============================================

const RED = "#D32F2F";
const BLACK = "#000000";
const GRAY_BG = "#F0F0F0";
const GRAY_TEXT = "#555555";
const BORDER = "#333333";
const LIGHT_BORDER = "#CCCCCC";

const s = StyleSheet.create({
  page: {
    fontFamily: "Helvetica",
    fontSize: 9,
    paddingTop: 35,
    paddingBottom: 70,
    paddingHorizontal: 40,
    color: BLACK,
  },

  // ---- HEADER ----
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 6,
  },
  logo: {
    width: 100,
    height: "auto",
  },
  companyInfoRight: {
    textAlign: "right",
    maxWidth: 220,
  },
  companyName: {
    fontSize: 14,
    fontFamily: "Helvetica-Bold",
    color: RED,
    textAlign: "right",
    marginBottom: 2,
  },
  companyReg: {
    fontSize: 7,
    color: GRAY_TEXT,
    textAlign: "right",
    marginBottom: 4,
  },
  companyLine: {
    fontSize: 7.5,
    color: GRAY_TEXT,
    lineHeight: 1.5,
    textAlign: "right",
  },

  // ---- DOC TITLE ----
  docTitleContainer: {
    alignItems: "center",
    marginBottom: 14,
    marginTop: 4,
  },
  docTitle: {
    fontSize: 22,
    fontFamily: "Helvetica-Bold",
    color: BLACK,
    textTransform: "uppercase",
    letterSpacing: 4,
  },
  redLine: {
    height: 2.5,
    backgroundColor: RED,
    marginTop: 6,
    width: "100%",
  },

  // ---- BILL TO + DOC INFO ----
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 14,
    marginBottom: 16,
  },
  infoBlock: {
    width: "48%",
  },
  infoLabel: {
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
    color: RED,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 5,
  },
  infoText: {
    fontSize: 8.5,
    lineHeight: 1.7,
    color: BLACK,
  },
  infoBold: {
    fontSize: 8.5,
    fontFamily: "Helvetica-Bold",
    color: BLACK,
  },

  // ---- TABLE ----
  tableContainer: {
    marginBottom: 10,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: GRAY_BG,
    borderTopWidth: 0.5,
    borderTopColor: BORDER,
    borderBottomWidth: 0.5,
    borderBottomColor: BORDER,
    paddingVertical: 7,
    paddingHorizontal: 4,
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 0.5,
    borderBottomColor: LIGHT_BORDER,
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
  colNo: { width: "6%", textAlign: "center" },
  colDesc: { width: "36%", paddingRight: 4 },
  colPrice: { width: "16%", textAlign: "right" },
  colQty: { width: "10%", textAlign: "center" },
  colDiscount: { width: "14%", textAlign: "right" },
  colAmount: { width: "18%", textAlign: "right" },
  thText: {
    fontSize: 7,
    fontFamily: "Helvetica-Bold",
    color: GRAY_TEXT,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  tdText: {
    fontSize: 8.5,
    color: BLACK,
  },

  // ---- TOTALS ----
  totalsContainer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 8,
  },
  totalsBox: {
    width: "42%",
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 3.5,
    paddingHorizontal: 6,
  },
  totalLabel: {
    fontSize: 8.5,
    color: GRAY_TEXT,
  },
  totalValue: {
    fontSize: 8.5,
    fontFamily: "Helvetica-Bold",
    color: BLACK,
  },
  grandTotalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 7,
    paddingHorizontal: 6,
    backgroundColor: RED,
    marginTop: 3,
  },
  grandTotalLabel: {
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
    color: "#FFFFFF",
  },
  grandTotalValue: {
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
    color: "#FFFFFF",
  },

  // ---- LEGAL FOOTER ----
  legalFooter: {
    position: "absolute",
    bottom: 25,
    left: 40,
    right: 40,
  },
  legalLine: {
    height: 0.5,
    backgroundColor: LIGHT_BORDER,
    marginBottom: 6,
  },
  legalText: {
    fontSize: 6,
    color: GRAY_TEXT,
    lineHeight: 1.5,
    textAlign: "center",
  },

  // ---- PAGE 2: T&C ----
  tcTitle: {
    fontSize: 18,
    fontFamily: "Helvetica-Bold",
    color: BLACK,
    textAlign: "center",
    textTransform: "uppercase",
    letterSpacing: 3,
    marginBottom: 18,
  },
  tcSection: {
    marginBottom: 12,
  },
  tcHeading: {
    fontSize: 9.5,
    fontFamily: "Helvetica-Bold",
    color: RED,
    marginBottom: 4,
  },
  tcBody: {
    fontSize: 8,
    lineHeight: 1.7,
    color: BLACK,
  },

  // ---- PAYMENT BOX ----
  paymentBox: {
    borderWidth: 1,
    borderColor: RED,
    padding: 12,
    marginTop: 10,
    marginBottom: 18,
  },
  paymentTitle: {
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
    color: RED,
    marginBottom: 5,
    textTransform: "uppercase",
  },
  paymentDetail: {
    fontSize: 8.5,
    lineHeight: 1.7,
    color: BLACK,
  },

  // ---- SIGNATURE BLOCK ----
  sigBlock: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 25,
  },
  sigBox: {
    width: "44%",
  },
  sigImageContainer: {
    height: 50,
    marginBottom: 4,
    justifyContent: "flex-end",
  },
  sigImage: {
    width: 100,
    height: "auto",
  },
  sigLine: {
    borderBottomWidth: 1,
    borderBottomColor: BLACK,
    marginBottom: 5,
    height: 50,
  },
  sigLabel: {
    fontSize: 7.5,
    color: GRAY_TEXT,
  },
  sigName: {
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    color: BLACK,
    marginTop: 2,
  },

  // ---- ACCEPTANCE ----
  acceptTitle: {
    fontSize: 12,
    fontFamily: "Helvetica-Bold",
    color: BLACK,
    textAlign: "center",
    textTransform: "uppercase",
    letterSpacing: 2,
    marginTop: 20,
    marginBottom: 15,
    borderTopWidth: 1,
    borderTopColor: LIGHT_BORDER,
    paddingTop: 15,
  },

  // ---- STAMP / THANK YOU ----
  thankYouText: {
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
    color: BLACK,
    textAlign: "center",
    marginTop: 15,
  },
  stampContainer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 15,
  },
  stampBox: {
    width: 160,
    alignItems: "center",
  },
  stampImageContainer: {
    height: 60,
    width: "100%",
    position: "relative",
  },
  stampImage: {
    width: 120,
    opacity: 0.9,
    position: "absolute",
    bottom: -10,
    left: 20,
  },
  stampLine: {
    borderBottomWidth: 1,
    borderBottomColor: BLACK,
    width: "100%",
    marginBottom: 5,
    marginTop: 5,
  },
  stampLabelText: {
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
    color: BLACK,
  },
  stampAutoText: {
    fontSize: 6,
    color: GRAY_TEXT,
    marginTop: 4,
    lineHeight: 1.4,
    textAlign: "center",
  },
});

// ============================================
// SHARED COMPONENTS
// ============================================

interface DocProps {
  order: Order;
  customer: Customer;
}

function DocHeader({ title, docNumber }: { title: string; docNumber: string }) {
  return (
    <>
      <View style={s.headerRow}>
        {/* Logo on the left */}
        <Image style={s.logo} src="/logo.png" />

        {/* Company details on the right */}
        <View style={s.companyInfoRight}>
          <Text style={s.companyName}>RZ MEGA RESOURCES</Text>
          <Text style={s.companyReg}>(003707379-A)</Text>
          <Text style={s.companyLine}>Email: rzmegaresources@gmail.com</Text>
          <Text style={s.companyLine}>Phone: 012-345 6789</Text>
          <Text style={s.companyLine}>
            No. 14, Jalan Mega 1, Taman Perindustrian Mega,
          </Text>
          <Text style={s.companyLine}>43500 Semenyih, Selangor</Text>
        </View>
      </View>

      {/* Document Title - centered */}
      <View style={s.docTitleContainer}>
        <Text style={s.docTitle}>{title}</Text>
        <Text
          style={{
            fontSize: 8,
            color: GRAY_TEXT,
            marginTop: 3,
          }}
        >
          {docNumber}
        </Text>
        <View style={s.redLine} />
      </View>
    </>
  );
}

function BillToSection({
  customer,
  order,
  title,
  docNumber,
}: {
  customer: Customer;
  order: Order;
  title: string;
  docNumber: string;
}) {
  return (
    <View style={s.infoRow}>
      <View style={s.infoBlock}>
        <Text style={s.infoLabel}>Bill To</Text>
        <Text style={s.infoBold}>{customer.name}</Text>
        <Text style={s.infoText}>{customer.company}</Text>
        <Text style={s.infoText}>Phone: {customer.phone}</Text>
        {customer.email && (
          <Text style={s.infoText}>Email: {customer.email}</Text>
        )}
        {customer.address && (
          <Text style={s.infoText}>{customer.address}</Text>
        )}
      </View>
      <View style={s.infoBlock}>
        <Text style={s.infoLabel}>{title} Details</Text>
        <Text style={s.infoText}>
          <Text style={s.infoBold}>{title} No: </Text>
          {docNumber}
        </Text>
        <Text style={s.infoText}>
          <Text style={s.infoBold}>Date: </Text>
          {fmtDateCaps(order.dateIssued)}
        </Text>
        {order.datePaid && (
          <Text style={s.infoText}>
            <Text style={s.infoBold}>Date Paid: </Text>
            {fmtDateCaps(order.datePaid)}
          </Text>
        )}
        <Text style={s.infoText}>
          <Text style={s.infoBold}>Status: </Text>
          {order.status}
        </Text>
      </View>
    </View>
  );
}

function ItemsTable({ items }: { items: OrderItem[] }) {
  return (
    <View style={s.tableContainer}>
      {/* Header Row */}
      <View style={s.tableHeader}>
        <Text style={[s.thText, s.colNo]}>No.</Text>
        <Text style={[s.thText, s.colDesc]}>Description</Text>
        <Text style={[s.thText, s.colPrice]}>Price/Unit</Text>
        <Text style={[s.thText, s.colQty]}>Qty</Text>
        <Text style={[s.thText, s.colDiscount]}>Discount</Text>
        <Text style={[s.thText, s.colAmount]}>Amount</Text>
      </View>
      {/* Data Rows */}
      {items.map((item, idx) => (
        <View style={s.tableRow} key={item.id || idx}>
          <Text style={[s.tdText, s.colNo]}>{idx + 1}</Text>
          <Text style={[s.tdText, s.colDesc]}>{item.description}</Text>
          <Text style={[s.tdText, s.colPrice]}>
            {fmtCurrency(item.unitPrice)}
          </Text>
          <Text style={[s.tdText, s.colQty]}>{item.quantity}</Text>
          <Text style={[s.tdText, s.colDiscount]}>—</Text>
          <Text style={[s.tdText, s.colAmount]}>
            {fmtCurrency(item.total)}
          </Text>
        </View>
      ))}
    </View>
  );
}

function TotalsSection({ order }: { order: Order }) {
  return (
    <View style={s.totalsContainer}>
      <View style={s.totalsBox}>
        <View style={s.totalRow}>
          <Text style={s.totalLabel}>Subtotal</Text>
          <Text style={s.totalValue}>{fmtCurrency(order.subtotal)}</Text>
        </View>
        <View style={s.totalRow}>
          <Text style={s.totalLabel}>Shipping</Text>
          <Text style={s.totalValue}>{fmtCurrency(0)}</Text>
        </View>
        <View style={s.totalRow}>
          <Text style={s.totalLabel}>Discount</Text>
          <Text style={s.totalValue}>-{fmtCurrency(order.discount)}</Text>
        </View>
        <View style={s.totalRow}>
          <Text style={s.totalLabel}>Deposit</Text>
          <Text style={s.totalValue}>{fmtCurrency(0)}</Text>
        </View>
        <View style={s.grandTotalRow}>
          <Text style={s.grandTotalLabel}>TOTAL AMOUNT</Text>
          <Text style={s.grandTotalValue}>
            {fmtCurrency(order.grandTotal)}
          </Text>
        </View>
      </View>
    </View>
  );
}

function LegalFooter() {
  return (
    <View style={s.legalFooter} fixed>
      <View style={s.legalLine} />
      <Text style={s.legalText}>
        This document is computer-generated. No signature is required unless
        stated otherwise.
      </Text>
      <Text style={s.legalText}>
        RZ Mega Resources (003707379-A) is registered under the Business
        Registration Act 1956.
      </Text>
      <Text style={s.legalText}>
        This business is NOT registered under the Sales and Services Tax (SST)
        Act 2018 and therefore is not eligible to impose SST.
      </Text>
    </View>
  );
}

function CompanyStamp({ showAutoText = false }: { showAutoText?: boolean }) {
  return (
    <View style={s.stampContainer}>
      <View style={s.stampBox}>
        <View style={s.stampImageContainer}>
          <Text style={{ position: "absolute", bottom: 5, left: 15, fontSize: 8, color: GRAY_TEXT, opacity: 0.5 }}>
            AUTHORISED SIGNATURE
          </Text>
          <Image src="/stamp.png" style={s.stampImage} />
        </View>
        <View style={s.stampLine} />
        <Text style={s.stampLabelText}>AUTHORISED SIGNATURE / COMPANY STAMP</Text>
        <Text style={s.sigName}>RZ Mega Resources</Text>
        {showAutoText && (
          <Text style={s.stampAutoText}>
            (GENERATED AUTOMATICALLY. NO SIGNATURE FROM RZ MEGA RESOURCES IS REQUIRED.)
          </Text>
        )}
      </View>
    </View>
  );
}

// ============================================
// RECEIPT DOCUMENT (1 page)
// ============================================

export function ReceiptDocument({ order, customer }: DocProps) {
  const seq = extractSequence(order.id);
  const docNumber = generateDocReference("OR", seq);

  return (
    <Document>
      <Page size="A4" style={s.page}>
        <DocHeader title="RECEIPT" docNumber={docNumber} />
        <BillToSection
          customer={customer}
          order={order}
          title="Receipt"
          docNumber={docNumber}
        />
        <ItemsTable items={order.items} />
        <TotalsSection order={order} />
        <Text style={s.thankYouText}>Thank you for your purchase!</Text>
        <CompanyStamp />
        <LegalFooter />
      </Page>
    </Document>
  );
}

// ============================================
// QUOTATION DOCUMENT (2 pages)
// ============================================

export function QuotationDocument({ order, customer }: DocProps) {
  const seq = extractSequence(order.id);
  const docNumber = generateDocReference("QT", seq);
  const issuedDate = toJsDate(order.dateIssued);
  const validityDate = addWorkingDays(issuedDate, 10);

  return (
    <Document>
      {/* PAGE 1: Quotation */}
      <Page size="A4" style={s.page}>
        <DocHeader title="QUOTATION" docNumber={docNumber} />
        <BillToSection
          customer={customer}
          order={order}
          title="Quotation"
          docNumber={docNumber}
        />
        <ItemsTable items={order.items} />
        <TotalsSection order={order} />
        <CompanyStamp />
        <LegalFooter />
      </Page>

      {/* PAGE 2: Terms & Conditions + Acceptance */}
      <Page size="A4" style={s.page}>
        <View style={s.redLine} />
        <Text style={[s.tcTitle, { marginTop: 14 }]}>
          Terms and Conditions
        </Text>

        {/* 1. Quotation Validity */}
        <View style={s.tcSection}>
          <Text style={s.tcHeading}>1. Quotation Validity</Text>
          <Text style={s.tcBody}>
            This quotation is valid for 10 working days from the date of issue (
            {fmtDateCaps(issuedDate)}). The quotation will expire on{" "}
            {fmtDateCaps(validityDate)}. After expiry, prices and availability are
            subject to confirmation.
          </Text>
        </View>

        {/* 2. Scope of Work */}
        <View style={s.tcSection}>
          <Text style={s.tcHeading}>2. Scope of Work</Text>
          <Text style={s.tcBody}>
            The services and/or products listed in this quotation are as
            described and agreed upon. Any additional work or changes to the
            scope will be quoted separately and must be agreed in writing before
            commencement.
          </Text>
        </View>

        {/* 3. Payment Terms */}
        <View style={s.tcSection}>
          <Text style={s.tcHeading}>3. Payment Terms</Text>
          <Text style={s.tcBody}>
            A deposit of 50% of the total amount is required upon acceptance of
            this quotation. The remaining balance is due upon completion and
            delivery. All payments must be made via bank transfer to the account
            specified below.
          </Text>
        </View>

        {/* 4. Cancellation Policy */}
        <View style={s.tcSection}>
          <Text style={s.tcHeading}>4. Cancellation Policy</Text>
          <Text style={s.tcBody}>
            Cancellation must be made in writing at least 3 working days before
            the commencement of work. Any deposits paid are non-refundable. If
            cancellation occurs after work has commenced, the client is liable
            for any costs incurred up to the date of cancellation.
          </Text>
        </View>

        {/* 5. Warranty & Liability */}
        <View style={s.tcSection}>
          <Text style={s.tcHeading}>5. Warranty & Liability</Text>
          <Text style={s.tcBody}>
            RZ Mega Resources warrants the quality of work and materials for a
            period of 30 days from delivery. Liability is limited to the total
            value of the quotation. RZ Mega Resources shall not be liable for
            any indirect or consequential damages.
          </Text>
        </View>

        {/* Payment Details Box */}
        <View style={s.paymentBox}>
          <Text style={s.paymentTitle}>Payment Details</Text>
          <Text style={s.paymentDetail}>Bank: Hong Leong Bank</Text>
          <Text style={s.paymentDetail}>Account Name: RESO</Text>
          <Text style={s.paymentDetail}>Account Number: 06900108226</Text>
          <Text style={s.paymentDetail}>Reference: {docNumber}</Text>
        </View>

        {/* ACCEPTANCE CONFIRMATION */}
        <Text style={s.acceptTitle}>Acceptance Confirmation</Text>
        <Text
          style={{
            fontSize: 8,
            color: GRAY_TEXT,
            textAlign: "center",
            marginBottom: 15,
            lineHeight: 1.6,
          }}
        >
          By signing below, the client confirms acceptance of the quotation{" "}
          {docNumber} and agrees to the Terms and Conditions stated above.
        </Text>

        {/* Signature Block */}
        <View style={s.sigBlock}>
          {/* Company Signature (with image) */}
          <View style={s.sigBox}>
            <View style={[s.sigImageContainer, { position: "relative" }]}>
              <Text style={{ position: "absolute", bottom: 5, left: 15, fontSize: 8, color: GRAY_TEXT, opacity: 0.5 }}>
                AUTHORISED SIGNATURE
              </Text>
              <Image style={{ width: 120, opacity: 0.9, position: "absolute", bottom: -10, left: 20 }} src="/stamp.png" />
            </View>
            <View
              style={{
                borderBottomWidth: 1,
                borderBottomColor: BLACK,
                marginBottom: 5,
              }}
            />
            <Text style={s.sigLabel}>Authorized Signature</Text>
            <Text style={s.sigName}>RZ Mega Resources</Text>
            <Text style={s.sigLabel}>Date: {fmtDateCaps(issuedDate)}</Text>
            <Text style={s.stampAutoText}>
              (GENERATED AUTOMATICALLY. NO SIGNATURE FROM RZ MEGA RESOURCES IS REQUIRED.)
            </Text>
          </View>

          {/* Client Acceptance */}
          <View style={s.sigBox}>
            <View style={s.sigLine} />
            <Text style={s.sigLabel}>Client Acceptance Signature</Text>
            <Text style={s.sigName}>{customer.name}</Text>
            <Text style={s.sigLabel}>{customer.company}</Text>
            <Text style={s.sigLabel}>Date: _______________</Text>
          </View>
        </View>

        <LegalFooter />
      </Page>
    </Document>
  );
}
