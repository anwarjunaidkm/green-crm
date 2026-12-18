"use client";

import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  ChevronRight,
  IndianRupee,
  Mail,
  MapPin,
  MessageCircle,
  MessageSquare,
  Package,
  Pencil,
  Phone,
  ShoppingCart,
  UserRound,
} from "lucide-react";

import type { ViewCustomerData } from "@/types/customer";

interface CustomerViewProps {
  data: ViewCustomerData;
}

function getInitials(name?: string | null): string {
  if (!name || !name.trim()) return "-";
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

function formatDateTime(dateStr?: string | null): string {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getOrderStatusStyle(status?: string) {
  const s = (status || "").toLowerCase();
  if (
    s.includes("completed") ||
    s.includes("delivered") ||
    s.includes("delivery")
  ) {
    return {
      backgroundColor: "#10b98114",
      color: "#059669",
      borderColor: "#10b98130",
    };
  }
  if (s.includes("shipped")) {
    return {
      backgroundColor: "#3b82f614",
      color: "#2563eb",
      borderColor: "#3b82f630",
    };
  }
  if (s.includes("feedback") || s.includes("repurchase")) {
    return {
      backgroundColor: "#8b5cf614",
      color: "#7c3aed",
      borderColor: "#8b5cf630",
    };
  }
  return {
    backgroundColor: "#f59e0b14",
    color: "#d97706",
    borderColor: "#f59e0b30",
  };
}

export default function CustomerView({ data }: CustomerViewProps) {
  const customer = data.customer_details;
  const lead = data.lead_details;
  const orders = data.orders ?? [];

  const phone = customer.phone || "";
  const totalSpent = orders.reduce(
    (sum, ord) => sum + (Number(ord.total_price) || 0),
    0,
  );

  return (
    <div className="min-h-full bg-[#f6f8fc] pb-24 lg:pb-8">
      {/* ======================================================
          HEADER
      ====================================================== */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-[60px] max-w-[1200px] items-center justify-between px-4 sm:px-6 lg:h-[68px]">
          <div className="flex min-w-0 items-center">
            <Link
              href="/customers"
              aria-label="Back to customers"
              className="mr-3 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-blue-600 transition hover:bg-blue-50"
            >
              <ArrowLeft size={19} />
            </Link>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="truncate text-[15px] font-semibold text-[#0b1d48] lg:text-[17px]">
                  Customer Details
                </h1>
                <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-medium text-slate-600">
                  {customer.customer_number}
                </span>
              </div>

              <p className="mt-0.5 hidden text-[9px] text-slate-400 sm:block">
                View customer profile, lead conversion and complete order history
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href={`/customers/${customer.id}/edit`}
              className="flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-[11px] font-medium text-slate-600 transition hover:bg-slate-50 hover:text-[#176b32]"
            >
              <Pencil size={14} />
              Edit
            </Link>
          </div>
        </div>
      </header>

      {/* ======================================================
          CONTENT
      ====================================================== */}
      <main className="mx-auto max-w-[1200px] px-4 py-4 sm:px-6 lg:py-6">
        {/* SUMMARY CARD */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_2px_10px_rgba(15,23,42,0.025)]">
          <div className="p-4 sm:p-5 lg:p-6">
            <div className="flex items-start gap-3 lg:gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#e5f2e7] text-sm font-bold text-[#176b32] lg:h-14 lg:w-14 lg:text-base">
                {getInitials(customer.name)}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="truncate text-[17px] font-semibold tracking-[-0.2px] text-[#0b1d48] lg:text-[20px]">
                    {customer.name || "-"}
                  </h2>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                    {orders.length} {orders.length === 1 ? "Order" : "Orders"}
                  </span>
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-500">
                  <span className="font-mono">{customer.customer_number}</span>
                  <span className="hidden h-1 w-1 rounded-full bg-slate-300 sm:block" />
                  <span className="flex items-center gap-1">
                    <CalendarDays size={12} />
                    Joined {formatDateTime(customer.created_at)}
                  </span>
                </div>
              </div>
            </div>

            {phone && (
              <div className="mt-5 grid grid-cols-3 gap-2 border-t border-slate-100 pt-4 sm:flex sm:gap-3">
                <a
                  href={`tel:${phone}`}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-[11px] font-medium text-slate-700 transition hover:bg-blue-50 hover:text-blue-700"
                >
                  <Phone size={14} />
                  Call
                </a>
                <a
                  href={`sms:${phone}`}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-[11px] font-medium text-slate-700 transition hover:bg-blue-50 hover:text-blue-700"
                >
                  <MessageSquare size={14} />
                  Message
                </a>
                <a
                  href={`https://wa.me/${phone.replace(/\D/g, "")}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-[11px] font-medium text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-700"
                >
                  <MessageCircle size={14} />
                  WhatsApp
                </a>
              </div>
            )}
          </div>
        </section>

        {/* MAIN GRID */}
        <div className="mt-5 grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
          {/* LEFT COLUMN */}
          <div className="space-y-5">
            {/* CUSTOMER INFORMATION */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.025)]">
              <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#e7f3e9] text-[#176b32]">
                  <UserRound size={16} />
                </div>
                <h3 className="text-sm font-semibold text-[#0b1d48]">
                  Customer Information
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
                <div>
                  <p className="flex items-center gap-1 text-[10px] font-medium uppercase tracking-wide text-slate-400">
                    <Phone size={11} />
                    Phone
                  </p>
                  {customer.phone ? (
                    <a
                      href={`tel:${customer.phone}`}
                      className="mt-1 inline-block font-semibold text-blue-600 hover:underline"
                    >
                      {customer.phone}
                    </a>
                  ) : (
                    <p className="mt-1 font-semibold text-slate-800">-</p>
                  )}
                </div>

                <div>
                  <p className="flex items-center gap-1 text-[10px] font-medium uppercase tracking-wide text-slate-400">
                    <Mail size={11} />
                    Email
                  </p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {customer.email || "-"}
                  </p>
                </div>

                <div className="sm:col-span-2">
                  <p className="flex items-center gap-1 text-[10px] font-medium uppercase tracking-wide text-slate-400">
                    <MapPin size={11} />
                    Delivery Address
                  </p>
                  <p className="mt-1 leading-relaxed text-slate-700">
                    {customer.delivery_address || "-"}
                  </p>
                </div>
              </div>
            </section>

            {/* ORDERS HISTORY */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.025)]">
              <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                    <ShoppingCart size={16} />
                  </div>
                  <h3 className="text-sm font-semibold text-[#0b1d48]">
                    Orders ({orders.length})
                  </h3>
                </div>
              </div>

              {orders.length === 0 ? (
                <p className="py-6 text-center text-xs text-slate-400">
                  No orders found for this customer.
                </p>
              ) : (
                <div className="space-y-3">
                  {orders.map((order) => {
                    const badgeStyle = getOrderStatusStyle(order.order_status);
                    const isPaid =
                      (order.payment_status || "").toLowerCase() === "paid";

                    return (
                      <Link
                        key={order.id}
                        href={`/orders/${order.id}`}
                        className="block rounded-xl border border-slate-100 bg-[#fbfcfd] p-3.5 transition hover:border-blue-200 hover:bg-blue-50/20"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-[#0b1d48]">
                              {order.reference_number}
                            </span>
                            <span
                              className="inline-flex rounded-full border px-2 py-0.5 text-[9px] font-semibold"
                              style={badgeStyle}
                            >
                              {order.order_status}
                            </span>
                          </div>

                          <div className="flex items-center gap-1 text-xs font-bold text-[#176b32]">
                            <span>₹{order.total_price}</span>
                            <ChevronRight
                              size={14}
                              className="text-slate-400"
                            />
                          </div>
                        </div>

                        <div className="mt-2.5 grid grid-cols-1 gap-1.5 text-[11px] text-slate-600 sm:grid-cols-2">
                          <div className="flex items-center gap-1.5">
                            <Package
                              size={12}
                              className="shrink-0 text-slate-400"
                            />
                            <span className="font-medium text-slate-800">
                              {order.product}
                            </span>
                            {order.item_code && (
                              <span className="font-mono text-[10px] text-slate-400">
                                ({order.item_code})
                              </span>
                            )}
                            <span>× {order.quantity}</span>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5 sm:justify-end">
                            {order.payment_method && (
                              <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[9px] font-semibold uppercase text-slate-600">
                                {order.payment_method}
                              </span>
                            )}
                            {order.payment_status && (
                              <span
                                className={`rounded-full px-1.5 py-0.5 text-[9px] font-semibold capitalize ${
                                  isPaid
                                    ? "bg-emerald-50 text-emerald-700"
                                    : "bg-amber-50 text-amber-700"
                                }`}
                              >
                                {order.payment_status}
                              </span>
                            )}
                          </div>
                        </div>

                        {order.delivery_address && (
                          <p className="mt-2 line-clamp-1 text-[10px] text-slate-500">
                            <MapPin
                              size={10}
                              className="mr-1 inline text-slate-400"
                            />
                            {order.delivery_address}
                          </p>
                        )}

                        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2 text-[10px] text-slate-400">
                          <span>
                            Unit: ₹{order.unit_price} • Disc: ₹{order.discount}
                          </span>
                          <span>{formatDateTime(order.created_at)}</span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </section>
          </div>

          {/* RIGHT COLUMN */}
          <div className="space-y-5 lg:sticky lg:top-5">
            {/* SUMMARY STATS */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-[9px] font-medium uppercase tracking-[0.08em] text-slate-400">
                Order Summary
              </p>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-100 bg-[#fafcfa] p-3.5">
                  <p className="text-lg font-bold text-[#0b1d48]">
                    {orders.length}
                  </p>
                  <p className="mt-0.5 text-[10px] text-slate-500">
                    Total Orders
                  </p>
                </div>

                <div className="rounded-xl border border-slate-100 bg-[#fafcfa] p-3.5">
                  <p className="flex items-center text-lg font-bold text-[#176b32]">
                    <IndianRupee size={14} />
                    {totalSpent.toFixed(2)}
                  </p>
                  <p className="mt-0.5 text-[10px] text-slate-500">
                    Total Spent
                  </p>
                </div>
              </div>
            </section>

            {/* CUSTOMER META & LEAD DETAILS */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-[9px] font-medium uppercase tracking-[0.08em] text-slate-400">
                Account Details
              </p>

              <div className="mt-4 space-y-3 text-xs">
                <MetaRow
                  label="Customer No"
                  value={customer.customer_number}
                />
                <MetaRow
                  label="Created"
                  value={formatDateTime(customer.created_at)}
                />
                <MetaRow
                  label="Updated"
                  value={formatDateTime(customer.updated_at)}
                />

                {lead && (
                  <>
                    <div className="flex items-center justify-between border-t border-slate-100 pt-2.5">
                      <span className="text-[11px] text-slate-400">
                        Source Lead
                      </span>
                      <Link
                        href={`/lead-view/${lead.id}`}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:underline"
                      >
                        <UserRound size={12} />
                        {lead.lead_code}
                      </Link>
                    </div>
                    {lead.converted_at && (
                      <MetaRow
                        label="Converted"
                        value={formatDateTime(lead.converted_at)}
                      />
                    )}
                  </>
                )}
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}

function MetaRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-[11px] text-slate-400">{label}</span>
      <span className="truncate font-medium text-slate-700">{value}</span>
    </div>
  );
}
