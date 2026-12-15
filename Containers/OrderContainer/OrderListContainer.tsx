"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Package,
  Plus,
  RefreshCw,
  Search,
  ShoppingCart,
  X,
} from "lucide-react";

import { useOrderFilters, useOrderList } from "@/hooks/useOrders";
import type { OrderListItem } from "@/types/order";

const PER_PAGE = 15;

function getInitials(name?: string | null): string {
  if (!name || !name.trim()) return "-";
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

function formatCreatedAt(dateStr?: string): string {
  if (!dateStr) return "-";
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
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
  if (s.includes("repurchase") || s.includes("feedback")) {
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

const AVATAR_BG_COLORS = [
  "bg-blue-100 text-blue-700",
  "bg-emerald-100 text-emerald-700",
  "bg-violet-100 text-violet-700",
  "bg-amber-100 text-amber-700",
  "bg-rose-100 text-rose-700",
  "bg-indigo-100 text-indigo-700",
  "bg-cyan-100 text-cyan-700",
];

export default function OrderListContainer() {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [orderStatusId, setOrderStatusId] = useState("");
  const [productId, setProductId] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 350);
    return () => clearTimeout(handler);
  }, [searchInput]);

  const { data: filtersData } = useOrderFilters();
  const orderStatuses = filtersData?.order_statuses ?? [];
  const products = filtersData?.products ?? [];
  const paymentMethods = filtersData?.payment_methods ?? [];
  const paymentStatuses = filtersData?.payment_statuses ?? [];

  const { data, isLoading, isFetching, isError, error, refetch } = useOrderList(
    {
      page,
      per_page: PER_PAGE,
      search: debouncedSearch,
      order_status_id: orderStatusId,
      product_id: productId,
      payment_method: paymentMethod,
      payment_status: paymentStatus,
    },
  );

  const orders: OrderListItem[] = data?.data ?? [];
  const pagination = data?.pagination;

  const totalPages = pagination?.last_page ?? 1;
  const totalRecords = pagination?.total ?? orders.length;
  const fromRecord =
    pagination?.from ?? (orders.length > 0 ? (page - 1) * PER_PAGE + 1 : 0);
  const toRecord =
    pagination?.to ??
    (orders.length > 0 ? (page - 1) * PER_PAGE + orders.length : 0);

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > totalPages || newPage === page || isFetching)
      return;
    setPage(newPage);
  };

  const handleClearFilters = () => {
    setSearchInput("");
    setDebouncedSearch("");
    setOrderStatusId("");
    setProductId("");
    setPaymentMethod("");
    setPaymentStatus("");
    setPage(1);
  };

  const hasActiveFilters =
    Boolean(debouncedSearch) ||
    Boolean(orderStatusId) ||
    Boolean(productId) ||
    Boolean(paymentMethod) ||
    Boolean(paymentStatus);

  return (
    <div className="min-h-full bg-[#f8fafc] pb-24 lg:pb-8">
      <div className="mx-auto w-full max-w-[1600px] px-4 py-5 sm:px-6 lg:px-8">
        {/* ====================================================
            PAGE HEADER
        ==================================================== */}
        <div className="mb-3.5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center lg:mb-5 lg:gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-[18px] font-bold tracking-[-0.3px] text-slate-900 lg:text-[24px]">
                Orders
              </h1>
              <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[9px] font-semibold text-blue-700 lg:px-2.5 lg:text-[11px]">
                {totalRecords} {totalRecords === 1 ? "order" : "orders"}
              </span>
            </div>
            <p className="mt-0.5 text-[10px] text-slate-400 lg:mt-1 lg:text-xs">
              Track and manage all customer orders, dispatch & payments
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => refetch()}
              disabled={isFetching}
              title="Refresh order list"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:bg-slate-50 disabled:opacity-50 lg:h-10 lg:w-10 lg:rounded-xl"
            >
              <RefreshCw
                size={14}
                className={`${isFetching ? "animate-spin text-blue-600" : ""} lg:h-4 lg:w-4`}
              />
            </button>

            {/* <Link
              href="/orders/add"
              className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg bg-[#176b32] px-3 text-[10px] font-semibold text-white shadow-sm transition hover:bg-[#125727] active:scale-[0.99] lg:h-10 lg:gap-2 lg:rounded-xl lg:px-4 lg:text-xs"
            >
              <Plus size={14} className="lg:h-4 lg:w-4" />
              Create Order
            </Link> */}
          </div>
        </div>

        {/* ====================================================
            SEARCH & FILTERS BAR
        ==================================================== */}
        <div className="mb-3 rounded-xl border border-slate-200 bg-white p-2 shadow-sm lg:mb-4 lg:rounded-2xl lg:p-3">
          <div className="grid grid-cols-2 gap-1.5 lg:grid-cols-5 lg:gap-2.5">
            {/* SEARCH */}
            <div className="relative col-span-2 lg:col-span-1">
              <Search
                size={13}
                className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 lg:left-3.5"
              />
              <input
                type="text"
                placeholder="Search reference, customer..."
                value={searchInput}
                onChange={(e) => {
                  setSearchInput(e.target.value);
                  setPage(1);
                }}
                className="h-7 w-full rounded-lg border border-slate-200 bg-white pl-7 pr-7 text-[9px] text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 lg:h-10 lg:rounded-xl lg:pl-9 lg:pr-8 lg:text-xs"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput("");
                    setDebouncedSearch("");
                    setPage(1);
                  }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 lg:right-2.5"
                >
                  <X size={12} />
                </button>
              )}
            </div>

            {/* ORDER STATUS FILTER */}
            <select
              value={orderStatusId}
              onChange={(e) => {
                setOrderStatusId(e.target.value);
                setPage(1);
              }}
              className="h-7 w-full rounded-lg border border-slate-200 bg-white px-1.5 text-[9px] text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 lg:h-10 lg:rounded-xl lg:px-3 lg:text-xs"
            >
              <option value="">All Statuses</option>
              {orderStatuses.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.name}
                </option>
              ))}
            </select>

            {/* PRODUCT FILTER */}
            <select
              value={productId}
              onChange={(e) => {
                setProductId(e.target.value);
                setPage(1);
              }}
              className="h-7 w-full rounded-lg border border-slate-200 bg-white px-1.5 text-[9px] text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 lg:h-10 lg:rounded-xl lg:px-3 lg:text-xs"
            >
              <option value="">All Products</option>
              {products.map((prod) => (
                <option key={prod.id} value={prod.id}>
                  {prod.name}
                </option>
              ))}
            </select>

            {/* PAYMENT METHOD FILTER */}
            <select
              value={paymentMethod}
              onChange={(e) => {
                setPaymentMethod(e.target.value);
                setPage(1);
              }}
              className="h-7 w-full rounded-lg border border-slate-200 bg-white px-1.5 text-[9px] text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 lg:h-10 lg:rounded-xl lg:px-3 lg:text-xs"
            >
              <option value="">Payment Method</option>
              {paymentMethods.map((pm) => (
                <option key={pm.id} value={pm.value}>
                  {pm.name}
                </option>
              ))}
            </select>

            {/* PAYMENT STATUS FILTER + RESET */}
            <div className="flex items-center gap-1.5 lg:gap-2">
              <select
                value={paymentStatus}
                onChange={(e) => {
                  setPaymentStatus(e.target.value);
                  setPage(1);
                }}
                className="h-7 w-full rounded-lg border border-slate-200 bg-white px-1.5 text-[9px] text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 lg:h-10 lg:rounded-xl lg:px-3 lg:text-xs"
              >
                <option value="">Payment Status</option>
                {paymentStatuses.map((ps) => (
                  <option key={ps.id} value={ps.value}>
                    {ps.name}
                  </option>
                ))}
              </select>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  title="Reset filters"
                  className="inline-flex h-7 shrink-0 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 px-1.5 text-[9px] font-semibold text-rose-700 transition hover:bg-rose-100 lg:h-10 lg:rounded-xl lg:px-3 lg:text-xs"
                >
                  <X size={12} />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* ====================================================
            ERROR STATE
        ==================================================== */}
        {isError && (
          <div className="mb-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs text-red-800">
            <p className="font-semibold">
              Failed to load orders from the server.
            </p>
            <p className="mt-0.5 text-red-600">
              {(error as { message?: string })?.message ||
                "Please verify your authorization token or network connection."}
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-2.5 inline-flex items-center gap-1 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700"
            >
              <RefreshCw size={12} /> Retry
            </button>
          </div>
        )}

        {/* ====================================================
            LOADING SKELETON
        ==================================================== */}
        {isLoading && !data && (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="space-y-4">
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className="flex animate-pulse items-center justify-between border-b border-slate-100 pb-3 last:border-b-0"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-slate-200" />
                    <div className="space-y-2">
                      <div className="h-4 w-32 rounded bg-slate-200" />
                      <div className="h-3 w-20 rounded bg-slate-100" />
                    </div>
                  </div>
                  <div className="h-4 w-24 rounded bg-slate-100" />
                  <div className="h-6 w-20 rounded-full bg-slate-200" />
                  <div className="h-4 w-28 rounded bg-slate-100" />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ====================================================
            EMPTY STATE
        ==================================================== */}
        {!isLoading && !isFetching && !isError && orders.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white py-16 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
              <ShoppingCart size={28} />
            </div>
            <h3 className="mt-4 text-sm font-semibold text-slate-800">
              No orders found
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              {hasActiveFilters
                ? "Try adjusting your search query or clear your active filters."
                : "No orders currently available. Click Create Order to add one."}
            </p>
            <div className="mt-4 flex items-center justify-center gap-2">
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Clear Filters
                </button>
              )}
              <Link
                href="/orders/add"
                className="rounded-xl bg-[#176b32] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#125727]"
              >
                Create Order
              </Link>
            </div>
          </div>
        )}

        {/* ====================================================
            DESKTOP TABLE VIEW (lg+)
        ==================================================== */}
        {!isError && orders.length > 0 && (
          <div
            className={`hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-opacity duration-150 lg:block ${
              isFetching ? "opacity-60" : "opacity-100"
            }`}
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[960px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-200 bg-[#fbfcfd] text-[11px] font-semibold text-slate-500">
                    <th className="px-4 py-3.5">Order & Customer</th>
                    <th className="px-4 py-3.5">Product</th>
                    <th className="px-4 py-3.5">Quantity</th>
                    <th className="px-4 py-3.5">Unit Price</th>
                    <th className="px-4 py-3.5">Discount</th>
                    <th className="px-4 py-3.5">Total Price</th>
                    <th className="px-4 py-3.5">Order Status</th>
                    <th className="px-4 py-3.5">Created At</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100 text-xs">
                  {orders.map((order, idx) => {
                    const initials = getInitials(order.customer_name);
                    const avatarBg =
                      AVATAR_BG_COLORS[idx % AVATAR_BG_COLORS.length];
                    const badgeStyle = getStatusBadgeStyle(order.order_status);

                    return (
                      <tr
                        key={order.id}
                        onClick={() => router.push(`/orders/${order.id}`)}
                        className="cursor-pointer transition hover:bg-slate-50/70"
                      >
                        {/* ORDER & CUSTOMER */}
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${avatarBg}`}
                            >
                              {initials}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-slate-900">
                                {order.customer_name || "-"}
                              </p>
                              <span className="font-mono text-[10px] text-slate-400">
                                {order.reference_number}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* PRODUCT */}
                        <td className="px-4 py-3 text-slate-700">
                          <div className="flex items-center gap-1.5">
                            <Package
                              size={13}
                              className="shrink-0 text-slate-400"
                            />
                            <span className="font-medium">
                              {order.product || "-"}
                            </span>
                          </div>
                        </td>

                        {/* QUANTITY */}
                        <td className="px-4 py-3 font-semibold text-slate-700">
                          {order.quantity}
                        </td>

                        {/* UNIT PRICE */}
                        <td className="px-4 py-3 text-slate-600">
                          ₹{order.unit_price}
                        </td>

                        {/* DISCOUNT */}
                        <td className="px-4 py-3 text-slate-600">
                          ₹{order.discount}
                        </td>

                        {/* TOTAL PRICE */}
                        <td className="px-4 py-3 font-bold text-[#176b32]">
                          ₹{order.total_price}
                        </td>

                        {/* ORDER STATUS */}
                        <td className="px-4 py-3">
                          <span
                            className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold"
                            style={badgeStyle}
                          >
                            {order.order_status}
                          </span>
                        </td>

                        {/* CREATED AT */}
                        <td className="px-4 py-3 text-slate-500">
                          <div className="flex items-center gap-1.5 whitespace-nowrap text-[11px]">
                            <CalendarDays
                              size={13}
                              className="text-slate-400"
                            />
                            <span>{formatCreatedAt(order.created_at)}</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* DESKTOP PAGINATION */}
            <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3.5">
              <p className="text-xs text-slate-500">
                Showing <span className="font-semibold">{fromRecord}</span> –{" "}
                <span className="font-semibold">{toRecord}</span> of{" "}
                <span className="font-semibold">{totalRecords}</span> orders
              </p>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handlePageChange(page - 1)}
                  disabled={page <= 1 || isFetching}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 disabled:opacity-40"
                  aria-label="Previous page"
                >
                  <ChevronLeft size={14} />
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter(
                    (p) =>
                      p === 1 || p === totalPages || Math.abs(p - page) <= 1,
                  )
                  .map((p, idx, arr) => {
                    const prevP = arr[idx - 1];
                    const showEllipsis = prevP && p - prevP > 1;

                    return (
                      <div key={p} className="flex items-center">
                        {showEllipsis && (
                          <span className="px-1 text-xs text-slate-400">
                            ...
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => handlePageChange(p)}
                          disabled={isFetching}
                          className={`flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-xs font-semibold transition ${
                            p === page
                              ? "bg-blue-600 text-white shadow-sm"
                              : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                          }`}
                        >
                          {p}
                        </button>
                      </div>
                    );
                  })}

                <button
                  type="button"
                  onClick={() => handlePageChange(page + 1)}
                  disabled={page >= totalPages || isFetching}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 disabled:opacity-40"
                  aria-label="Next page"
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ====================================================
            MOBILE CARDS VIEW (< lg)
        ==================================================== */}
        {!isError && orders.length > 0 && (
          <div
            className={`space-y-3 transition-opacity duration-150 lg:hidden ${
              isFetching ? "opacity-60" : "opacity-100"
            }`}
          >
            <div className="space-y-3">
              {orders.map((order, idx) => {
                const initials = getInitials(order.customer_name);
                const avatarBg =
                  AVATAR_BG_COLORS[idx % AVATAR_BG_COLORS.length];
                const badgeStyle = getStatusBadgeStyle(order.order_status);

                return (
                  <Link
                    key={order.id}
                    href={`/orders/${order.id}`}
                    className="block rounded-xl border border-slate-100 bg-white p-3 shadow-sm transition hover:border-slate-200 active:bg-slate-50"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <div
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${avatarBg}`}
                        >
                          {initials}
                        </div>
                        <div className="min-w-0">
                          <h3 className="truncate text-[10px] font-bold text-[#081b4b]">
                            {order.customer_name || "-"}
                          </h3>
                          <p className="mt-0.5 font-mono text-[8px] text-slate-400">
                            {order.reference_number}
                          </p>
                        </div>
                      </div>

                      <span
                        className="shrink-0 rounded-full border px-2 py-0.5 text-[8px] font-semibold"
                        style={badgeStyle}
                      >
                        {order.order_status}
                      </span>
                    </div>

                    <div className="mt-2.5 grid grid-cols-2 gap-1.5 border-t border-slate-100 pt-2.5 text-[9px]">
                      <div className="flex items-center gap-1 text-slate-700">
                        <Package
                          size={11}
                          className="shrink-0 text-slate-400"
                        />
                        <span className="truncate font-medium">
                          {order.product} × {order.quantity}
                        </span>
                      </div>

                      <div className="text-right text-[10px] font-bold text-[#176b32]">
                        ₹{order.total_price}
                      </div>

                      <div className="text-[8px] text-slate-500">
                        Unit: ₹{order.unit_price} • Disc: ₹{order.discount}
                      </div>

                      <div className="flex items-center justify-end gap-1 text-[8px] text-slate-400">
                        <CalendarDays size={10} />
                        <span>{formatCreatedAt(order.created_at)}</span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>

            {/* MOBILE COUNT & PAGINATION */}
            <div className="flex items-center justify-between px-1 text-[9px] text-slate-500">
              <p>
                Showing {fromRecord}–{toRecord} of {totalRecords} orders
              </p>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handlePageChange(page - 1)}
                  disabled={page <= 1 || isFetching}
                  className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-slate-600 disabled:opacity-40"
                >
                  Prev
                </button>
                <span className="font-semibold text-slate-700">
                  {page} / {totalPages}
                </span>
                <button
                  type="button"
                  onClick={() => handlePageChange(page + 1)}
                  disabled={page >= totalPages || isFetching}
                  className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-slate-600 disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
