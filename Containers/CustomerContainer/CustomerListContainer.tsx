"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  Search,
  UserRound,
  X,
} from "lucide-react";

import { useCustomerList } from "@/hooks/useCustomers";
import type { CustomerListItem } from "@/types/customer";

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

const AVATAR_BG_COLORS = [
  "bg-blue-100 text-blue-700",
  "bg-emerald-100 text-emerald-700",
  "bg-violet-100 text-violet-700",
  "bg-amber-100 text-amber-700",
  "bg-rose-100 text-rose-700",
  "bg-indigo-100 text-indigo-700",
  "bg-cyan-100 text-cyan-700",
];

export default function CustomerListContainer() {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 350);
    return () => clearTimeout(handler);
  }, [searchInput]);

  const { data, isLoading, isFetching, isError, error, refetch } =
    useCustomerList({
      page,
      per_page: PER_PAGE,
      search: debouncedSearch,
    });

  const customers: CustomerListItem[] = data?.data ?? [];
  const pagination = data?.pagination;

  const totalPages = pagination?.last_page ?? 1;
  const totalRecords = pagination?.total ?? customers.length;
  const fromRecord =
    pagination?.from ?? (customers.length > 0 ? (page - 1) * PER_PAGE + 1 : 0);
  const toRecord =
    pagination?.to ??
    (customers.length > 0 ? (page - 1) * PER_PAGE + customers.length : 0);

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > totalPages || newPage === page || isFetching)
      return;
    setPage(newPage);
  };

  const handleClearFilters = () => {
    setSearchInput("");
    setDebouncedSearch("");
    setPage(1);
  };

  const hasActiveFilters = Boolean(debouncedSearch);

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
                Customers
              </h1>
              <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[9px] font-semibold text-blue-700 lg:px-2.5 lg:text-[11px]">
                {totalRecords} {totalRecords === 1 ? "customer" : "customers"}
              </span>
            </div>
            <p className="mt-0.5 text-[10px] text-slate-400 lg:mt-1 lg:text-xs">
              View and manage your customer directory and delivery addresses
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => refetch()}
              disabled={isFetching}
              title="Refresh customer list"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:bg-slate-50 disabled:opacity-50 lg:h-10 lg:w-10 lg:rounded-xl"
            >
              <RefreshCw
                size={14}
                className={`${isFetching ? "animate-spin text-blue-600" : ""} lg:h-4 lg:w-4`}
              />
            </button>
          </div>
        </div>

        {/* ====================================================
            SEARCH BAR
        ==================================================== */}
        <div className="mb-3 rounded-xl border border-slate-200 bg-white p-2 shadow-sm lg:mb-4 lg:flex lg:items-center lg:justify-between lg:rounded-2xl lg:p-3">
          <div className="relative w-full lg:w-80">
            <Search
              size={14}
              className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 lg:left-3.5"
            />
            <input
              type="text"
              placeholder="Search name, phone, email, customer number..."
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                setPage(1);
              }}
              className="h-8 w-full rounded-lg border border-slate-200 bg-white pl-8 pr-7 text-[10px] text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 lg:h-10 lg:rounded-xl lg:pl-9 lg:pr-8 lg:text-xs"
            />
            {searchInput && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 lg:right-2.5"
              >
                <X size={13} />
              </button>
            )}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="mt-2 hidden h-9 items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 active:scale-95 lg:mt-0 lg:inline-flex"
            >
              <X size={14} />
              Reset Filter
            </button>
          )}
        </div>

        {/* ====================================================
            ERROR STATE
        ==================================================== */}
        {isError && (
          <div className="mb-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs text-red-800">
            <p className="font-semibold">
              Failed to load customers from the server.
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
                  <div className="h-4 w-36 rounded bg-slate-100" />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ====================================================
            EMPTY STATE
        ==================================================== */}
        {!isLoading && !isFetching && !isError && customers.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white py-16 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
              <UserRound size={28} />
            </div>
            <h3 className="mt-4 text-sm font-semibold text-slate-800">
              No customers found
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              {hasActiveFilters
                ? "Try adjusting your search query or clear your active filters."
                : "No customers currently available."}
            </p>
            {hasActiveFilters && (
              <div className="mt-4">
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Clear Filters
                </button>
              </div>
            )}
          </div>
        )}

        {/* ====================================================
            DESKTOP TABLE VIEW (lg+)
        ==================================================== */}
        {!isError && customers.length > 0 && (
          <div
            className={`hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-opacity duration-150 lg:block ${
              isFetching ? "opacity-60" : "opacity-100"
            }`}
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-200 bg-[#fbfcfd] text-[11px] font-semibold text-slate-500">
                    <th className="px-4 py-3.5">Customer Details</th>
                    <th className="px-4 py-3.5">Phone</th>
                    <th className="px-4 py-3.5">Email</th>
                    <th className="px-4 py-3.5">Delivery Address</th>
                    <th className="px-4 py-3.5">Created At</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100 text-xs">
                  {customers.map((customer, idx) => {
                    const initials = getInitials(customer.name);
                    const avatarBg =
                      AVATAR_BG_COLORS[idx % AVATAR_BG_COLORS.length];

                    return (
                      <tr
                        key={customer.id}
                        onClick={() => router.push(`/customers/${customer.id}`)}
                        className="cursor-pointer transition hover:bg-slate-50/70"
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${avatarBg}`}
                            >
                              {initials}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-slate-900">
                                {customer.name || "-"}
                              </p>
                              <span className="font-mono text-[10px] text-slate-400">
                                {customer.customer_number}
                              </span>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-3">
                          {customer.phone ? (
                            <a
                              href={`tel:${customer.phone}`}
                              onClick={(e) => e.stopPropagation()}
                              className="whitespace-nowrap text-slate-600 transition hover:text-blue-600 hover:underline"
                            >
                              {customer.phone}
                            </a>
                          ) : (
                            <span className="text-slate-400">-</span>
                          )}
                        </td>

                        <td className="px-4 py-3">
                          {customer.email ? (
                            <a
                              href={`mailto:${customer.email}`}
                              onClick={(e) => e.stopPropagation()}
                              className="text-slate-600 transition hover:text-blue-600 hover:underline"
                            >
                              {customer.email}
                            </a>
                          ) : (
                            <span className="text-slate-400">-</span>
                          )}
                        </td>

                        <td className="px-4 py-3 text-slate-600">
                          <p
                            className="line-clamp-2 max-w-[280px] text-[11px]"
                            title={customer.delivery_address || ""}
                          >
                            {customer.delivery_address || "-"}
                          </p>
                        </td>

                        <td className="px-4 py-3 text-slate-500">
                          <div className="flex items-center gap-1.5 whitespace-nowrap text-[11px]">
                            <CalendarDays
                              size={13}
                              className="text-slate-400"
                            />
                            <span>{formatCreatedAt(customer.created_at)}</span>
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
                <span className="font-semibold">{totalRecords}</span> customers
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
        {!isError && customers.length > 0 && (
          <div
            className={`space-y-3 transition-opacity duration-150 lg:hidden ${
              isFetching ? "opacity-60" : "opacity-100"
            }`}
          >
            <div className="space-y-3">
              {customers.map((customer, idx) => {
                const initials = getInitials(customer.name);
                const avatarBg =
                  AVATAR_BG_COLORS[idx % AVATAR_BG_COLORS.length];

                return (
                  <div
                    key={customer.id}
                    onClick={() => router.push(`/customers/${customer.id}`)}
                    className="cursor-pointer rounded-xl border border-slate-100 bg-white p-3 shadow-sm transition hover:border-slate-200 active:bg-slate-50"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/customers/${customer.id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="flex min-w-0 items-center gap-2.5"
                      >
                        <div
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${avatarBg}`}
                        >
                          {initials}
                        </div>
                        <div className="min-w-0">
                          <h3 className="truncate text-[10px] font-bold text-[#081b4b]">
                            {customer.name || "-"}
                          </h3>
                          <p className="mt-0.5 font-mono text-[8px] text-slate-400">
                            {customer.customer_number}
                          </p>
                        </div>
                      </Link>

                      {customer.phone && (
                        <a
                          href={`tel:${customer.phone}`}
                          onClick={(e) => e.stopPropagation()}
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#dce8fb] bg-[#f2f7ff] text-[#0066f5]"
                          aria-label={`Call ${customer.name}`}
                        >
                          <Phone size={12} />
                        </a>
                      )}
                    </div>

                    <div className="mt-2.5 space-y-1.5 border-t border-slate-100 pt-2.5 text-[9px] text-slate-600">
                      {customer.phone && (
                        <div className="flex items-center gap-1.5">
                          <Phone size={10} className="shrink-0 text-slate-400" />
                          <span>{customer.phone}</span>
                        </div>
                      )}

                      {customer.email && (
                        <div className="flex items-center gap-1.5">
                          <Mail size={10} className="shrink-0 text-slate-400" />
                          <span className="truncate">{customer.email}</span>
                        </div>
                      )}

                      {customer.delivery_address && (
                        <div className="flex items-start gap-1.5">
                          <MapPin
                            size={10}
                            className="mt-0.5 shrink-0 text-slate-400"
                          />
                          <p className="line-clamp-2 text-[8px] text-slate-500">
                            {customer.delivery_address}
                          </p>
                        </div>
                      )}

                      <div className="flex items-center gap-1 text-[8px] text-slate-400">
                        <CalendarDays size={10} />
                        <span>{formatCreatedAt(customer.created_at)}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* MOBILE COUNT & PAGINATION */}
            <div className="flex items-center justify-between px-1 text-[9px] text-slate-500">
              <p>
                Showing {fromRecord}–{toRecord} of {totalRecords} customers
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
