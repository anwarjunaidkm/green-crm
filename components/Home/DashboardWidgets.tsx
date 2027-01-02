"use client";

import type { ElementType } from "react";
import Link from "next/link";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { AlertCircle, CalendarDays, RefreshCw } from "lucide-react";

import { formatCompactCurrency, formatCurrency } from "@/lib/dashboardHelpers";
import type {
  DashboardLeadPerformanceItem,
  DashboardMonthlyRevenueItem,
  DashboardOrderSummary,
} from "@/types/dashboard";

export function DateRangeFilter({
  fromDate,
  toDate,
  onFromChange,
  onToChange,
  onRefresh,
  isFetching = false,
}: {
  fromDate: Date | null;
  toDate: Date | null;
  onFromChange: (date: Date | null) => void;
  onToChange: (date: Date | null) => void;
  onRefresh: () => void;
  isFetching?: boolean;
}) {
  return (
    <div className="grid w-full grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-center gap-1.5 sm:flex sm:w-auto sm:gap-2">
      <div className="flex h-9 min-w-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 shadow-xs focus-within:border-[#176b32] focus-within:ring-1 focus-within:ring-[#176b32]/20">
        <CalendarDays size={13} className="shrink-0 text-slate-500" />
        <DatePicker
          selected={fromDate}
          onChange={(date: Date | null) => onFromChange(date)}
          selectsStart
          startDate={fromDate ?? undefined}
          endDate={toDate ?? undefined}
          maxDate={toDate ?? undefined}
          dateFormat="dd MMM yy"
          isClearable
          placeholderText="From date"
          wrapperClassName="min-w-0 flex-1"
          className="w-full min-w-0 cursor-pointer bg-transparent pr-6 text-[11px] font-medium text-slate-700 outline-none placeholder:text-slate-400 sm:w-[100px] sm:text-xs"
          popperPlacement="bottom-start"
          popperClassName="!z-50"
        />
      </div>

      <div className="flex h-9 min-w-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 shadow-xs focus-within:border-[#176b32] focus-within:ring-1 focus-within:ring-[#176b32]/20">
        <CalendarDays size={13} className="shrink-0 text-slate-500" />
        <DatePicker
          selected={toDate}
          onChange={(date: Date | null) => onToChange(date)}
          selectsEnd
          startDate={fromDate ?? undefined}
          endDate={toDate ?? undefined}
          minDate={fromDate ?? undefined}
          dateFormat="dd MMM yy"
          isClearable
          placeholderText="To date"
          wrapperClassName="min-w-0 flex-1"
          className="w-full min-w-0 cursor-pointer bg-transparent pr-6 text-[11px] font-medium text-slate-700 outline-none placeholder:text-slate-400 sm:w-[100px] sm:text-xs"
          popperPlacement="bottom-end"
          popperClassName="!z-50"
        />
      </div>

      <button
        type="button"
        onClick={onRefresh}
        disabled={isFetching}
        title="Refresh"
        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-xs transition hover:bg-slate-50 disabled:opacity-50"
      >
        <RefreshCw
          size={14}
          className={isFetching ? "animate-spin text-[#176b32]" : ""}
        />
      </button>
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="mx-auto w-full max-w-[1600px] animate-pulse space-y-4 px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-6 w-52 rounded bg-slate-200" />
          <div className="h-3 w-72 rounded bg-slate-100" />
        </div>
        <div className="h-9 w-40 rounded-xl bg-slate-200" />
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 rounded-2xl bg-white p-4 shadow-sm" />
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-24 rounded-2xl bg-white p-4 shadow-sm" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <div className="h-64 rounded-2xl bg-white p-5 shadow-sm" />
        <div className="h-64 rounded-2xl bg-white p-5 shadow-sm" />
      </div>
    </div>
  );
}

export function DashboardErrorBanner({
  message,
  onRetry,
}: {
  message?: string;
  onRetry: () => void;
}) {
  return (
    <div className="mx-auto max-w-lg px-4 py-12">
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
        <AlertCircle size={28} className="mx-auto text-red-500" />
        <h2 className="mt-3 text-sm font-semibold text-red-900">
          Failed to load dashboard
        </h2>
        <p className="mt-1 text-xs text-red-600">
          {message || "Please verify your connection and try again."}
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700"
        >
          <RefreshCw size={13} /> Retry
        </button>
      </div>
    </div>
  );
}

export function CoreKpiCard({
  icon: Icon,
  iconClass,
  label,
  value,
  badgeText,
}: {
  icon: ElementType;
  iconClass: string;
  label: string;
  value: string | number;
  badgeText: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_12px_rgba(15,40,20,0.03)] sm:p-5">
      <div
        className={`flex h-9 w-9 items-center justify-center rounded-xl ${iconClass}`}
      >
        <Icon size={17} />
      </div>

      <p className="mt-3.5 text-[11px] font-medium text-slate-500">{label}</p>

      <div className="mt-1.5 flex items-end justify-between gap-2">
        <p className="text-[22px] font-bold leading-none text-slate-900 sm:text-[26px]">
          {value}
        </p>
        <span className="text-[10px] font-semibold text-emerald-600">
          {badgeText}
        </span>
      </div>
    </div>
  );
}

export function LeadProgressListCard({
  title,
  subtitle,
  actionHref,
  actionLabel,
  items,
}: {
  title: string;
  subtitle: string;
  actionHref: string;
  actionLabel: string;
  items: DashboardLeadPerformanceItem[];
}) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_12px_rgba(15,40,20,0.03)] sm:p-5">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
          <p className="mt-0.5 text-[10px] text-slate-400">{subtitle}</p>
        </div>

        <Link
          href={actionHref}
          className="text-[11px] font-semibold text-[#176b32] transition hover:underline"
        >
          {actionLabel}
        </Link>
      </div>

      {items.length === 0 ? (
        <p className="py-8 text-center text-xs text-slate-400">
          No lead status data available
        </p>
      ) : (
        <div className="mt-4 space-y-3">
          {items.map((item, idx) => {
            const count = Number(item.count ?? item.value ?? 0) || 0;
            const pct = Number(item.percentage ?? 0);
            const label = item.name || item.label || "-";
            const color = item.color || "#176b32";

            return (
              <div key={item.status_id ?? `${label}-${idx}`}>
                <div className="mb-1 flex items-center justify-between gap-4">
                  <span className="text-[11px] font-medium text-slate-700">
                    {label}
                  </span>

                  <div className="flex items-center gap-2.5 text-[11px]">
                    <span className="text-[10px] text-slate-400">{pct}%</span>
                    <span className="min-w-[20px] text-right font-semibold text-slate-900">
                      {count}
                    </span>
                  </div>
                </div>

                <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.min(100, Math.max(0, pct))}%`,
                      backgroundColor: color,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function MonthlyRevenueChartCard({
  title,
  subtitle,
  items,
  totalAmount,
}: {
  title: string;
  subtitle: string;
  items: DashboardMonthlyRevenueItem[];
  totalAmount?: number | string;
}) {
  const maxVal = Math.max(...items.map((m) => Number(m.revenue) || 0), 1);
  const computedTotal =
    totalAmount !== undefined
      ? totalAmount
      : items.reduce((sum, m) => sum + (Number(m.revenue) || 0), 0);

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_12px_rgba(15,40,20,0.03)] sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
          <p className="mt-0.5 text-[10px] text-slate-400">{subtitle}</p>
        </div>

        <span className="rounded-full bg-[#edf8ef] px-2.5 py-1 text-[11px] font-semibold text-[#176b32]">
          {formatCurrency(computedTotal)} total
        </span>
      </div>

      {items.length === 0 ? (
        <p className="py-10 text-center text-xs text-slate-400">
          No monthly revenue data available
        </p>
      ) : (
        <div className="mt-5 flex items-end gap-2 overflow-x-auto rounded-2xl border border-slate-100 bg-[#fbfcfd] p-4 sm:gap-4">
          {items.map((m, idx) => {
            const rev = Number(m.revenue) || 0;
            const heightPct =
              rev > 0 ? Math.max(14, Math.round((rev / maxVal) * 100)) : 8;
            const isLatest = idx === items.length - 1;
            const shortLabel = m.label.split(" ")[0] || m.label;

            return (
              <div
                key={m.month || `${m.label}-${idx}`}
                className="flex min-w-[44px] flex-1 flex-col items-center gap-1.5"
              >
                <span className="text-[9px] font-semibold text-slate-600">
                  {formatCompactCurrency(rev)}
                </span>
                <div className="flex h-32 w-full items-end justify-center">
                  <div
                    className={`w-full max-w-[34px] rounded-t-lg transition-all duration-300 ${
                      isLatest ? "bg-[#0d8a53]" : "bg-[#52c997]"
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                </div>
                <span
                  className={`text-[10px] ${
                    isLatest
                      ? "font-bold text-slate-900"
                      : "font-medium text-slate-500"
                  }`}
                >
                  {shortLabel}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function OrderPaymentSummaryCard({
  title,
  subtitle,
  orderSummary,
}: {
  title: string;
  subtitle: string;
  orderSummary?: DashboardOrderSummary;
}) {
  const statuses = orderSummary?.orders_by_status ?? [];
  const totalOrders = Math.max(
    Number(orderSummary?.total_orders ?? 0),
    statuses.reduce((s, item) => s + (Number(item.count) || 0), 0),
    1,
  );
  const payment = orderSummary?.payment_summary;

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_12px_rgba(15,40,20,0.03)] sm:p-5">
      <div>
        <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
        <p className="mt-0.5 text-[10px] text-slate-400">{subtitle}</p>
      </div>

      {statuses.length === 0 ? (
        <p className="py-6 text-center text-xs text-slate-400">
          No order status breakdown available
        </p>
      ) : (
        <div className="mt-4 space-y-2.5">
          {statuses.map((st) => {
            const pct = Math.round(((Number(st.count) || 0) / totalOrders) * 100);
            return (
              <div key={st.status_id}>
                <div className="mb-1 flex items-center justify-between text-[11px]">
                  <span className="font-medium text-slate-700">{st.name}</span>
                  <span className="font-semibold text-slate-900">
                    {st.count}
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-blue-600 transition-all duration-300"
                    style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {payment && (
        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-slate-100 bg-[#fafcfa] p-3">
            <p className="text-[10px] font-medium text-slate-500">COD Orders</p>
            <p className="mt-1 text-lg font-bold text-slate-900">
              {payment.cod_count}
            </p>
            <p className="mt-0.5 text-[10px] font-medium text-amber-600">
              Unpaid: {formatCurrency(payment.unpaid_amount)}
            </p>
          </div>

          <div className="rounded-xl border border-slate-100 bg-[#fafcfa] p-3">
            <p className="text-[10px] font-medium text-slate-500">
              Prepaid Orders
            </p>
            <p className="mt-1 text-lg font-bold text-slate-900">
              {payment.prepaid_count}
            </p>
            <p className="mt-0.5 text-[10px] font-medium text-emerald-600">
              Paid: {formatCurrency(payment.paid_amount)}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
