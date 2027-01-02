"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  CalendarDays,
  Check,
  Clock3,
  CreditCard,
  History,
  IndianRupee,
  Mail,
  MapPin,
  MessageCircle,
  MessageSquare,
  Package,
  Pencil,
  Phone,
  RefreshCw,
  RotateCcw,
  Trash2,
  UserRound,
  X,
} from "lucide-react";

import { useDeleteOrder } from "@/hooks/useOrders";
import type {
  OrderFollowUpItem,
  OrderProgressStep,
  OrderStatusHistoryItem,
  ViewOrderData,
} from "@/types/order";

interface OrderViewProps {
  order: ViewOrderData;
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

function formatLabel(value?: string | null): string {
  if (!value) return "-";
  return value.replace(/_/g, " ");
}

function getStatusBadgeStyle(status?: string) {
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

export default function OrderView({ order }: OrderViewProps) {
  const router = useRouter();
  const deleteOrderMutation = useDeleteOrder();
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const details = order.order_details;
  const customer = order.customer;
  const product = order.product;
  const lead = order.lead;
  const orderProgress: OrderProgressStep[] = order.order_progress ?? [];
  const statusHistory: OrderStatusHistoryItem[] = order.status_history ?? [];
  const followUps: OrderFollowUpItem[] = order.follow_ups ?? [];

  const id = String(details.id);
  const referenceNumber = details.reference_number;
  const customerName = customer?.name || lead?.customer_name || "-";
  const phone = customer?.phone || lead?.phone || "";
  const statusName = details.order_status?.name || "-";
  const badgeStyle = getStatusBadgeStyle(statusName);
  const createdAtDisplay = formatDateTime(details.created_at);
  const updatedAtDisplay = formatDateTime(details.updated_at);
  const isPaid = (details.payment_status || "").toLowerCase() === "paid";
  const isRepurchaseFollowUp =
    details.order_status?.slug === "repurchase_follow_up" ||
    (details.order_status?.name || "").toLowerCase().includes("repurchase");
  const isOrderCompleted =
    details.order_status?.slug === "order_completed" ||
    (details.order_status?.name || "").toLowerCase().trim() ===
      "order completed";
  const isPendingForDispatch =
    details.order_status?.slug === "pending_for_dispatch" ||
    (details.order_status?.name || "").toLowerCase().trim() ===
      "pending for dispatch";

  return (
    <div className="min-h-full bg-[#f6f8fc] pb-24 lg:pb-8">
      {/* ======================================================
          HEADER (EDIT & DELETE ONLY HERE)
      ====================================================== */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-[60px] max-w-[1200px] items-center justify-between px-4 sm:px-6 lg:h-[68px]">
          <div className="flex min-w-0 items-center">
            <Link
              href="/orders"
              aria-label="Back to orders"
              className="mr-3 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-blue-600 transition hover:bg-blue-50"
            >
              <ArrowLeft size={19} />
            </Link>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="truncate text-[15px] font-semibold text-[#0b1d48] lg:text-[17px]">
                  Order Details
                </h1>
                <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-medium text-slate-600">
                  {referenceNumber}
                </span>
              </div>

              <p className="mt-0.5 hidden text-[9px] text-slate-400 sm:block">
                View order items, pricing, payment and delivery details
              </p>
            </div>
          </div>

          {isPendingForDispatch && (
            <div className="flex items-center gap-2">
              <Link
                href={`/orders/${id}/edit`}
                className="flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-[11px] font-medium text-slate-600 transition hover:bg-slate-50 hover:text-[#176b32]"
              >
                <Pencil size={14} />
                Edit
              </Link>

              <button
                type="button"
                onClick={() => {
                  setDeleteError("");
                  setShowDeleteModal(true);
                }}
                title="Delete Order"
                className="flex h-9 items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3 text-[11px] font-medium text-red-600 transition hover:border-red-300 hover:bg-red-50"
              >
                <Trash2 size={14} />
                Delete
              </button>
            </div>
          )}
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
                {getInitials(customerName)}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="truncate text-[17px] font-semibold tracking-[-0.2px] text-[#0b1d48] lg:text-[20px]">
                    {customerName}
                  </h2>

                  <span
                    className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-semibold"
                    style={badgeStyle}
                  >
                    {statusName}
                  </span>
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-500">
                  <span className="font-mono">{referenceNumber}</span>
                  {customer?.customer_number && (
                    <>
                      <span className="hidden h-1 w-1 rounded-full bg-slate-300 sm:block" />
                      <span className="font-mono">
                        {customer.customer_number}
                      </span>
                    </>
                  )}
                  <span className="hidden h-1 w-1 rounded-full bg-slate-300 sm:block" />
                  <span className="flex items-center gap-1">
                    <CalendarDays size={12} />
                    Created {createdAtDisplay}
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

          {orderProgress.length > 0 && (
            <div className="border-t border-slate-100 bg-[#fbfcfe] px-4 py-4 sm:px-5 lg:px-6">
              <p className="mb-3 text-[9px] font-medium uppercase tracking-[0.08em] text-slate-400">
                Order Progress
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {orderProgress.map((step) => {
                  const isDone = step.is_completed || step.is_current;
                  return (
                    <div
                      key={`progress-${step.status_id}-${step.slug}`}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-medium ${
                        step.is_current
                          ? "border-blue-500 bg-blue-50 text-blue-700"
                          : isDone
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-slate-200 bg-white text-slate-400"
                      }`}
                    >
                      {isDone && <Check size={11} strokeWidth={2.5} />}
                      <span>{step.name}</span>
                      {step.completed_at_formatted && (
                        <span className="text-[9px] opacity-75">
                          • {step.completed_at_formatted}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* DETAILS GRID */}
        <div className="mt-5 grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
          {/* LEFT COLUMN */}
          <div className="space-y-5">
            {/* PRODUCT & PRICING */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.025)]">
              <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#e7f3e9] text-[#176b32]">
                  <Package size={16} />
                </div>
                <h3 className="text-sm font-semibold text-[#0b1d48]">
                  Product & Pricing
                </h3>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs sm:grid-cols-3">
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
                    Product
                  </p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {product?.name || "-"}
                  </p>
                  {product?.item_code && (
                    <p className="mt-0.5 font-mono text-[10px] text-slate-400">
                      {product.item_code}
                    </p>
                  )}
                </div>

                <InfoField
                  label="Quantity"
                  value={String(details.quantity)}
                />
                <InfoField
                  label="Unit Price"
                  value={`₹${details.unit_price}`}
                />
                <InfoField
                  label="Discount"
                  value={`₹${details.discount}`}
                />
                <div className="col-span-2 sm:col-span-1">
                  <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
                    Total Price
                  </p>
                  <p className="mt-1 flex items-center gap-0.5 text-base font-bold text-[#176b32]">
                    <IndianRupee size={14} />
                    {details.total_price}
                  </p>
                </div>
              </div>
            </section>

            {/* PAYMENT & DELIVERY */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.025)]">
              <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                  <CreditCard size={16} />
                </div>
                <h3 className="text-sm font-semibold text-[#0b1d48]">
                  Payment & Delivery
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
                    Payment Method
                  </p>
                  <p className="mt-1 font-semibold uppercase text-slate-800">
                    {details.payment_method || "-"}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
                    Payment Status
                  </p>
                  {details.payment_status ? (
                    <span
                      className={`mt-1 inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-semibold capitalize ${
                        isPaid
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {details.payment_status}
                    </span>
                  ) : (
                    <p className="mt-1 text-slate-700">-</p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <p className="flex items-center gap-1 text-[10px] font-medium uppercase tracking-wide text-slate-400">
                    <MapPin size={11} />
                    Delivery Address
                  </p>
                  <p className="mt-1 leading-relaxed text-slate-700">
                    {details.delivery_address || "-"}
                  </p>
                </div>

                <div className="sm:col-span-2">
                  <p className="flex items-center gap-1 text-[10px] font-medium uppercase tracking-wide text-slate-400">
                    <MessageSquare size={11} />
                    Remarks
                  </p>
                  <p className="mt-1 leading-relaxed text-slate-700">
                    {details.remarks || "-"}
                  </p>
                </div>
              </div>
            </section>

            {/* DESKTOP HISTORY SECTION */}
            <div className="hidden lg:block">
              <OrderHistorySection
                statusHistory={statusHistory}
                followUps={followUps}
              />
            </div>
          </div>

          {/* RIGHT COLUMN */}
          <div className="space-y-5 lg:sticky lg:top-5">
            {/* DESKTOP UPDATE STATUS BUTTON */}
            <section className="hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.025)] lg:block">
              <div>
                <p className="text-[9px] font-medium uppercase tracking-[0.08em] text-slate-400">
                  Current Status
                </p>
                <span
                  className="mt-2 inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold"
                  style={badgeStyle}
                >
                  {statusName}
                </span>
              </div>

              {isRepurchaseFollowUp && (
                <Link
                  href={`/orders/add?previous_order_id=${id}`}
                  className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 text-[11px] font-semibold text-white shadow-[0_4px_12px_rgba(37,99,235,0.18)] transition hover:bg-blue-700"
                >
                  <RotateCcw size={14} />
                  Reorder
                </Link>
              )}

              {!isOrderCompleted && (
                <Link
                  href={`/orders/${id}/update-status`}
                  className={`${isRepurchaseFollowUp ? "mt-2.5" : "mt-5"} flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#176b32] text-[11px] font-semibold text-white shadow-[0_4px_12px_rgba(23,107,50,0.16)] transition hover:bg-[#125727]`}
                >
                  <Pencil size={14} />
                  Update Order Status
                </Link>
              )}
            </section>

            {/* CUSTOMER DETAILS */}
            {customer && (
              <section className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-[9px] font-medium uppercase tracking-[0.08em] text-slate-400">
                  Customer Details
                </p>

                <div className="mt-4 space-y-3 text-xs">
                  <MetaRow label="Customer No" value={customer.customer_number} />
                  <MetaRow label="Name" value={customer.name} />
                  {customer.phone && (
                    <MetaRow label="Phone" value={customer.phone} />
                  )}
                  {customer.email && (
                    <div className="flex items-center justify-between gap-3">
                      <span className="flex items-center gap-1 text-[11px] text-slate-400">
                        <Mail size={11} />
                        Email
                      </span>
                      <span className="truncate font-medium text-slate-700">
                        {customer.email}
                      </span>
                    </div>
                  )}
                  {customer.delivery_address && (
                    <div className="border-t border-slate-100 pt-2.5">
                      <p className="text-[10px] text-slate-400">
                        Saved Address
                      </p>
                      <p className="mt-1 text-[11px] text-slate-700">
                        {customer.delivery_address}
                      </p>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* ORDER INFORMATION */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-[9px] font-medium uppercase tracking-[0.08em] text-slate-400">
                Order Information
              </p>

              <div className="mt-4 space-y-3 text-xs">
                <MetaRow label="Reference" value={referenceNumber} />
                <MetaRow label="Status" value={statusName} />
                {details.created_by && (
                  <MetaRow label="Created By" value={details.created_by} />
                )}
                {details.updated_by && (
                  <MetaRow label="Updated By" value={details.updated_by} />
                )}
                <MetaRow label="Created" value={createdAtDisplay} />
                <MetaRow label="Updated" value={updatedAtDisplay} />
                {lead && (
                  <div className="flex items-center justify-between border-t border-slate-100 pt-2.5">
                    <span className="text-[11px] text-slate-400">Lead</span>
                    <Link
                      href={`/lead-view/${lead.id}`}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:underline"
                    >
                      <UserRound size={12} />
                      {lead.lead_code}
                    </Link>
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>

        {/* MOBILE BOTTOM SECTION: HISTORY + UPDATE ORDER STATUS BUTTON */}
        <div className="mt-5 space-y-4 lg:hidden">
          <OrderHistorySection
            statusHistory={statusHistory}
            followUps={followUps}
          />

          {isRepurchaseFollowUp && (
            <Link
              href={`/orders/add?previous_order_id=${id}`}
              className="flex h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-blue-600 text-[13px] font-semibold text-white shadow-[0_4px_12px_rgba(37,99,235,0.2)] transition hover:bg-blue-700 active:scale-[0.99]"
            >
              <RotateCcw size={16} />
              Reorder
            </Link>
          )}

          {!isOrderCompleted && (
            <Link
              href={`/orders/${id}/update-status`}
              className="flex h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#176b32] text-[13px] font-semibold text-white shadow-[0_4px_12px_rgba(23,107,50,0.18)] transition hover:bg-[#125727] active:scale-[0.99]"
            >
              <Pencil size={16} />
              Update Order Status
            </Link>
          )}
        </div>
      </main>

      {/* DELETE CONFIRMATION MODAL */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity"
            onClick={() =>
              !deleteOrderMutation.isPending && setShowDeleteModal(false)
            }
          />

          <div className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <button
              type="button"
              onClick={() => setShowDeleteModal(false)}
              disabled={deleteOrderMutation.isPending}
              className="absolute right-4 top-4 rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            >
              <X size={18} />
            </button>

            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600">
                <AlertTriangle size={22} />
              </div>

              <div>
                <h3 className="text-sm font-semibold text-[#0b1d48]">
                  Delete Order
                </h3>
                <p className="text-[11px] text-slate-500">
                  This action is permanent and cannot be undone.
                </p>
              </div>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-slate-600">
              Are you sure you want to delete order{" "}
              <strong className="text-[#0b1d48]">{referenceNumber}</strong> for{" "}
              <strong className="text-[#0b1d48]">{customerName}</strong>?
            </p>

            {deleteError && (
              <p className="mt-3 rounded-lg bg-red-50 p-2.5 text-xs text-red-600">
                {deleteError}
              </p>
            )}

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={deleteOrderMutation.isPending}
                onClick={() => setShowDeleteModal(false)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={deleteOrderMutation.isPending}
                onClick={async () => {
                  try {
                    setDeleteError("");
                    await deleteOrderMutation.mutateAsync(details.id);
                    router.push("/orders");
                  } catch (err: unknown) {
                    const errorObj = err as {
                      response?: { data?: { message?: string } };
                      message?: string;
                    };
                    setDeleteError(
                      errorObj.response?.data?.message ||
                        errorObj.message ||
                        "Failed to delete order. Please try again.",
                    );
                  }
                }}
                className="flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-red-700 active:scale-[0.99] disabled:opacity-50"
              >
                {deleteOrderMutation.isPending ? (
                  <>
                    <RefreshCw size={13} className="animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 size={13} />
                    Delete Order
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function OrderHistorySection({
  statusHistory,
  followUps,
}: {
  statusHistory: OrderStatusHistoryItem[];
  followUps: OrderFollowUpItem[];
}) {
  return (
    <div className="space-y-5">
      {/* FOLLOW-UP HISTORY */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.025)]">
        <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
            <Clock3 size={16} />
          </div>
          <h3 className="text-sm font-semibold text-[#0b1d48]">
            Follow-ups ({followUps.length})
          </h3>
        </div>

        {followUps.length === 0 ? (
          <p className="py-4 text-center text-xs text-slate-400">
            No follow-ups scheduled yet.
          </p>
        ) : (
          <div className="space-y-4">
            {followUps.map((fu) => (
              <div
                key={`followup-${fu.id}`}
                className="relative border-l-2 border-slate-200 pl-4 pb-1"
              >
                <span
                  className={`absolute -left-[5px] top-1 h-2 w-2 rounded-full ${
                    fu.is_completed ? "bg-emerald-600" : "bg-amber-500"
                  }`}
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold capitalize text-[#0b1d48]">
                    {formatLabel(fu.followup_type)}
                    {fu.attempt_number > 1 ? ` (Attempt ${fu.attempt_number})` : ""}
                  </p>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[9px] font-semibold ${
                      fu.is_completed
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {fu.is_completed ? "Completed" : "Scheduled"}
                  </span>
                </div>

                {fu.scheduled_date && (
                  <p className="mt-1 flex items-center gap-1.5 text-[10px] text-slate-500">
                    <CalendarDays size={11} />
                    Scheduled: {fu.scheduled_date}
                    {fu.scheduled_time ? ` ${fu.scheduled_time}` : ""}
                  </p>
                )}

                {fu.call_outcome && (
                  <p className="mt-1 text-[10px] font-medium capitalize text-blue-700">
                    Outcome: {formatLabel(fu.call_outcome)}
                  </p>
                )}

                {fu.remarks && (
                  <p className="mt-1 text-[11px] text-slate-600">
                    {fu.remarks}
                  </p>
                )}

                <div className="mt-1 flex flex-wrap items-center gap-2 text-[10px] text-slate-400">
                  {fu.order_status && <span>{fu.order_status}</span>}
                  {fu.handled_by && <span>• By {fu.handled_by}</span>}
                  {fu.completed_at && (
                    <span>• {formatDateTime(fu.completed_at)}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* STATUS HISTORY */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.025)]">
        <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#e7f3e9] text-[#176b32]">
            <History size={16} />
          </div>
          <h3 className="text-sm font-semibold text-[#0b1d48]">
            Status History ({statusHistory.length})
          </h3>
        </div>

        {statusHistory.length === 0 ? (
          <p className="py-4 text-center text-xs text-slate-400">
            No status history recorded yet.
          </p>
        ) : (
          <div className="space-y-4">
            {statusHistory.map((item) => (
              <div
                key={`status-history-${item.id}`}
                className="relative border-l-2 border-slate-200 pl-4 pb-1"
              >
                <span className="absolute -left-[5px] top-1 h-2 w-2 rounded-full bg-[#176b32]" />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-[#0b1d48]">
                    {item.status}
                  </p>
                  <span className="text-[10px] text-slate-400">
                    {formatDateTime(item.changed_at)}
                  </span>
                </div>

                {item.remarks && (
                  <p className="mt-1 text-[11px] text-slate-600">
                    {item.remarks}
                  </p>
                )}

                {item.changed_by && (
                  <p className="mt-1 text-[10px] text-slate-400">
                    By {item.changed_by}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function InfoField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
        {label}
      </p>
      <p className="mt-1 font-semibold text-slate-800">{value}</p>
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
