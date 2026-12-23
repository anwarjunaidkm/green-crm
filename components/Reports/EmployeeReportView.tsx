"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import {
  ArrowLeft,
  Award,
  CalendarDays,
  Mail,
  Package,
  Phone,
  PhoneCall,
  RefreshCw,
} from "lucide-react";

import { useEmployeePerformanceView } from "@/hooks/useReports";
import {
  formatCompactCurrency,
  formatCurrency,
  getInitials,
  toArray,
} from "@/lib/dashboardHelpers";
import type {
  CallOutcomeItem,
  EmployeePerformanceTrendItem,
  LeadStatusBreakdownItem,
  ReportOrderStatusItem,
  ReportOverdueItem,
  TopProductItem,
} from "@/types/report";

interface EmployeeReportViewProps {
  employeeId: string;
}

function parseYmd(str: string | null): Date | null {
  if (!str) return null;
  const parts = str.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

function formatDateYmd(date: Date | null): string | undefined {
  if (!date) return undefined;
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function resolveName(val: unknown): string {
  if (!val) return "-";
  if (typeof val === "string") return val;
  if (typeof val === "object" && "name" in (val as Record<string, unknown>)) {
    return String((val as { name?: string }).name || "-");
  }
  return "-";
}

function DeltaBadge({
  delta,
  isCurrency = false,
}: {
  delta?: number | string | null;
  isCurrency?: boolean;
}) {
  if (delta === undefined || delta === null || delta === "") return null;
  const num = Number(delta);
  if (Number.isNaN(num) || num === 0) return null;
  const positive = num > 0;

  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold ${
        positive
          ? "bg-emerald-50 text-emerald-700"
          : "bg-rose-50 text-rose-600"
      }`}
    >
      {positive ? "+" : ""}
      {isCurrency ? formatCompactCurrency(num) : num}
    </span>
  );
}

export default function EmployeeReportView({
  employeeId,
}: EmployeeReportViewProps) {
  const searchParams = useSearchParams();

  const [fromDate, setFromDate] = useState<Date | null>(() =>
    parseYmd(searchParams.get("from")),
  );

  const [toDate, setToDate] = useState<Date | null>(() =>
    parseYmd(searchParams.get("to")),
  );

  const fromStr = formatDateYmd(fromDate);
  const toStr = formatDateYmd(toDate);

  const {
    data: response,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useEmployeePerformanceView(employeeId, {
    from: fromStr,
    to: toStr,
  });

  if (isLoading && !response) {
    return (
      <main className="mx-auto w-full max-w-[1600px] animate-pulse space-y-4 px-4 py-6 sm:px-6 lg:px-8">
        <div className="h-8 w-56 rounded-lg bg-slate-200" />
        <div className="h-28 rounded-2xl bg-slate-100" />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {[...Array(4)].map((_, idx) => (
            <div key={idx} className="h-24 rounded-2xl bg-slate-100" />
          ))}
        </div>
      </main>
    );
  }

  if (isError && !response) {
    return (
      <main className="mx-auto max-w-lg px-4 py-12">
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center">
          <p className="text-sm font-semibold text-rose-900">
            Failed to load employee report
          </p>
          <p className="mt-1 text-xs text-rose-600">
            {error instanceof Error ? error.message : "Please try again."}
          </p>
          <div className="mt-4 flex justify-center gap-2">
            <Link
              href="/reports"
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700"
            >
              Back to Reports
            </Link>
            <button
              type="button"
              onClick={() => refetch()}
              className="inline-flex items-center gap-1 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white"
            >
              <RefreshCw size={12} /> Retry
            </button>
          </div>
        </div>
      </main>
    );
  }

  const d = response?.data;
  const periodLabel = d?.period?.label;
  const profile = d?.profile;
  const summary = d?.summary;
  const trend = toArray<EmployeePerformanceTrendItem>(d?.trend);
  const leadStatuses = toArray<LeadStatusBreakdownItem>(
    d?.lead_status_breakdown,
  );
  const callOutcomes = d?.call_outcomes;
  const callOutcomeItems = toArray<CallOutcomeItem>(callOutcomes?.items);
  const orderSummary = d?.order_summary;
  const ordersByStatus = toArray<ReportOrderStatusItem>(
    orderSummary?.orders_by_status,
  );
  const topProducts = toArray<TopProductItem>(d?.top_products);
  const leadFollowUps = d?.lead_follow_ups;
  const leadOverdueItems = toArray<ReportOverdueItem>(
    leadFollowUps?.overdue_items,
  );
  const orderFollowUps = d?.order_follow_ups;
  const orderOverdueItems = toArray<ReportOverdueItem>(
    orderFollowUps?.overdue_items,
  );

  const maxTrendRevenue = Math.max(
    1,
    ...trend.map((t) => Number(t.revenue ?? 0) || 0),
  );
  const totalOrdersByStatus = Math.max(
    1,
    ordersByStatus.reduce((acc, s) => acc + (Number(s.count) || 0), 0),
  );

  return (
    <main className="mx-auto w-full max-w-[1600px] px-4 py-5 pb-24 sm:px-6 lg:px-8 lg:py-7 lg:pb-10">
      {/* TOP NAV + DATE RANGE */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <Link
            href="/reports"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-xs hover:bg-slate-50"
            aria-label="Back to reports"
          >
            <ArrowLeft size={16} />
          </Link>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-bold text-slate-900 sm:text-xl">
                {profile?.name || "Employee Report"}
              </h1>
              {periodLabel && (
                <span className="rounded-full bg-[#edf8ef] px-2.5 py-0.5 text-[10px] font-semibold text-[#176b32]">
                  {periodLabel}
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-400">
              Individual employee performance analytics
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 shadow-xs">
            <CalendarDays size={13} className="shrink-0 text-slate-500" />
            <DatePicker
              selected={fromDate}
              onChange={(date: Date | null) => setFromDate(date)}
              selectsStart
              startDate={fromDate ?? undefined}
              endDate={toDate ?? undefined}
              dateFormat="dd MMM yyyy"
              isClearable
              placeholderText="From date"
              className="w-[95px] cursor-pointer bg-transparent pr-4 text-[11px] font-medium text-slate-700 outline-none placeholder:text-slate-400"
            />
            <span className="text-slate-300">-</span>
            <DatePicker
              selected={toDate}
              onChange={(date: Date | null) => setToDate(date)}
              selectsEnd
              startDate={fromDate ?? undefined}
              endDate={toDate ?? undefined}
              minDate={fromDate ?? undefined}
              dateFormat="dd MMM yyyy"
              isClearable
              placeholderText="To date"
              className="w-[95px] cursor-pointer bg-transparent pr-4 text-[11px] font-medium text-slate-700 outline-none placeholder:text-slate-400"
            />
          </div>

          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            title="Refresh report"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-xs hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={14}
              className={isFetching ? "animate-spin text-[#176b32]" : ""}
            />
          </button>
        </div>
      </div>

      {/* PROFILE CARD */}
      <section className="mt-5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs sm:p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#edf8ef] text-base font-bold text-[#176b32]">
              {getInitials(profile?.name)}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-bold text-slate-900">
                  {profile?.name || "-"}
                </h2>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    profile?.is_active
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {profile?.is_active ? "Active" : "Inactive"}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                {resolveName(profile?.designation)} ·{" "}
                {resolveName(profile?.department)}
                {profile?.role ? ` · ${profile.role}` : ""}
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                {profile?.phone && (
                  <span className="inline-flex items-center gap-1">
                    <Phone size={12} /> {profile.phone}
                  </span>
                )}
                {profile?.email && (
                  <span className="inline-flex items-center gap-1">
                    <Mail size={12} /> {profile.email}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 sm:text-right">
            {profile?.rank !== undefined && (
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2">
                <p className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase text-amber-700">
                  <Award size={12} /> Rank
                </p>
                <p className="text-sm font-bold text-amber-900">
                  #{profile.rank}
                  {profile.total_employees
                    ? ` of ${profile.total_employees}`
                    : ""}
                </p>
              </div>
            )}
            <div className="rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2">
              <p className="text-[10px] text-slate-400">Joining Date</p>
              <p className="text-xs font-semibold text-slate-700">
                {profile?.joining_date || "-"}
              </p>
            </div>
            <div className="rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2">
              <p className="text-[10px] text-slate-400">Last Activity</p>
              <p className="text-xs font-semibold text-slate-700">
                {profile?.last_activity_at || "-"}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SUMMARY KPIS */}
      <section className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4 lg:gap-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-medium text-slate-500">
              Assigned Leads
            </p>
            <DeltaBadge delta={summary?.assigned_leads_delta} />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {summary?.assigned_leads ?? 0}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-medium text-slate-500">
              Converted Leads
            </p>
            <DeltaBadge delta={summary?.converted_leads_delta} />
          </div>
          <p className="mt-2 text-2xl font-bold text-emerald-700">
            {summary?.converted_leads ?? 0}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            Conversion Rate: {summary?.conversion_rate ?? 0}%
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-medium text-slate-500">
              Total Revenue
            </p>
            <DeltaBadge delta={summary?.revenue_delta} isCurrency />
          </div>
          <p className="mt-2 text-xl font-bold text-slate-900 sm:text-2xl">
            {formatCurrency(summary?.total_revenue ?? 0)}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            {summary?.orders_count ?? 0} orders · AOV{" "}
            {formatCurrency(summary?.average_order_value ?? 0)}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <p className="text-[11px] font-medium text-slate-500">
            Paid vs Unpaid
          </p>
          <p className="mt-2 text-lg font-bold text-emerald-700">
            {formatCurrency(summary?.paid_amount ?? 0)}
          </p>
          <p className="mt-1 text-[11px] font-medium text-amber-600">
            Unpaid: {formatCurrency(summary?.unpaid_amount ?? 0)}
          </p>
        </div>
      </section>

      {/* TREND & LEAD STATUS BREAKDOWN */}
      <section className="mt-5 grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        {/* Performance Trend */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs sm:p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Performance Trend
              </h3>
              <p className="text-[11px] text-slate-400">
                Leads, orders &amp; revenue over selected period
              </p>
            </div>
          </div>

          {trend.length === 0 ? (
            <p className="py-10 text-center text-xs text-slate-400">
              No trend data for this period
            </p>
          ) : (
            <div className="flex h-52 items-end gap-2 overflow-x-auto rounded-xl border border-slate-100 bg-[#fafdfb] px-3 pb-3 pt-6">
              {trend.map((t, idx) => {
                const rev = Number(t.revenue ?? 0) || 0;
                const heightPct = Math.max(
                  6,
                  Math.round((rev / maxTrendRevenue) * 100),
                );

                return (
                  <div
                    key={t.key ?? idx}
                    className="flex min-w-[44px] flex-1 flex-col items-center justify-end gap-1.5"
                    title={`${t.label || t.key}: ${formatCurrency(rev)} · ${t.orders_count ?? 0} orders · ${t.leads_count ?? 0} leads`}
                  >
                    <span className="text-[9px] font-semibold text-slate-500">
                      {formatCompactCurrency(rev)}
                    </span>
                    <div
                      className="w-full max-w-[28px] rounded-t-md bg-[#176b32] transition-all"
                      style={{ height: `${heightPct}%` }}
                    />
                    <span className="truncate text-[9px] text-slate-500">
                      {t.label || t.key}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Lead Status Breakdown */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs sm:p-5">
          <h3 className="text-sm font-semibold text-slate-900">
            Lead Status Breakdown
          </h3>
          <p className="mb-4 text-[11px] text-slate-400">
            Distribution across pipeline stages
          </p>

          {leadStatuses.length === 0 ? (
            <p className="py-10 text-center text-xs text-slate-400">
              No lead breakdown data available
            </p>
          ) : (
            <div className="space-y-3">
              {leadStatuses.map((item, idx) => {
                const pct = Math.min(
                  100,
                  Math.max(0, Number(item.percentage ?? 0)),
                );
                return (
                  <div key={item.status_id ?? item.slug ?? idx}>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700">
                        {item.name}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {item.count ?? 0} ({pct}%)
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: item.color || "#176b32",
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* CALL OUTCOMES & ORDER SUMMARY */}
      <section className="mt-5 grid grid-cols-1 gap-4 xl:grid-cols-2">
        {/* Call Outcomes */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs sm:p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Call Outcomes
              </h3>
              <p className="text-[11px] text-slate-400">
                Follow-up call results in period
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
              <PhoneCall size={12} /> {callOutcomes?.total_calls ?? 0} calls
            </span>
          </div>

          {callOutcomeItems.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-400">
              No call outcome records in this period
            </p>
          ) : (
            <div className="space-y-2.5">
              {callOutcomeItems.map((item, idx) => (
                <div
                  key={item.outcome ?? idx}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/50 px-3.5 py-2.5 text-xs"
                >
                  <span className="font-medium capitalize text-slate-700">
                    {(item.label || item.outcome || "-").replace(/_/g, " ")}
                  </span>
                  <span className="font-semibold text-slate-900">
                    {item.calls ?? 0} ({item.percentage ?? 0}%)
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Order Summary */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs sm:p-5">
          <h3 className="text-sm font-semibold text-slate-900">Order Summary</h3>
          <p className="mb-4 text-[11px] text-slate-400">
            Status distribution, payment methods &amp; collection
          </p>

          <div className="space-y-2.5">
            {ordersByStatus.length === 0 ? (
              <p className="py-4 text-center text-xs text-slate-400">
                No order status breakdown
              </p>
            ) : (
              ordersByStatus.map((st, idx) => {
                const count = Number(st.count ?? 0);
                const pct = Math.round((count / totalOrdersByStatus) * 100);
                return (
                  <div key={st.status_id ?? idx}>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="text-slate-700">{st.name}</span>
                      <span className="font-semibold text-slate-900">
                        {count}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-blue-600"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-slate-100 pt-4">
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="text-[10px] text-slate-500">COD Orders</p>
              <p className="mt-0.5 text-base font-bold text-slate-900">
                {orderSummary?.payment_method?.cod_count ?? 0}
              </p>
              <p className="text-[10px] text-amber-600">
                Unpaid:{" "}
                {formatCurrency(orderSummary?.payment_status?.unpaid_amount ?? 0)}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="text-[10px] text-slate-500">Prepaid Orders</p>
              <p className="mt-0.5 text-base font-bold text-slate-900">
                {orderSummary?.payment_method?.prepaid_count ?? 0}
              </p>
              <p className="text-[10px] text-emerald-600">
                Paid:{" "}
                {formatCurrency(orderSummary?.payment_status?.paid_amount ?? 0)}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* TOP PRODUCTS */}
      <section className="mt-5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs sm:p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Top Products
            </h3>
            <p className="text-[11px] text-slate-400">
              Top selling products by this employee
            </p>
          </div>
          <Package size={16} className="text-slate-400" />
        </div>

        {topProducts.length === 0 ? (
          <p className="py-8 text-center text-xs text-slate-400">
            No product sales in this period
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] font-semibold text-slate-400">
                  <th className="py-2.5 pr-4">Product</th>
                  <th className="px-4 py-2.5 text-right">Units Sold</th>
                  <th className="px-4 py-2.5 text-right">Orders</th>
                  <th className="px-4 py-2.5 text-right">Share %</th>
                  <th className="py-2.5 pl-4 text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {topProducts.map((prod, idx) => (
                  <tr key={prod.product_id ?? prod.id ?? idx}>
                    <td className="py-3 pr-4">
                      <p className="font-semibold text-slate-900">
                        {prod.name || "-"}
                      </p>
                      <p className="font-mono text-[10px] text-slate-400">
                        {prod.item_code || "-"}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-right text-slate-700">
                      {prod.units_sold ?? 0}
                    </td>
                    <td className="px-4 py-3 text-right text-slate-700">
                      {prod.orders_count ?? 0}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-emerald-700">
                      {prod.share_percentage ?? 0}%
                    </td>
                    <td className="py-3 pl-4 text-right font-bold text-slate-900">
                      {formatCurrency(prod.revenue ?? 0)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* LEAD FOLLOW-UPS & ORDER FOLLOW-UPS */}
      <section className="mt-5 grid grid-cols-1 gap-4 xl:grid-cols-2">
        {/* Lead Follow-ups */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs sm:p-5">
          <h3 className="text-sm font-semibold text-slate-900">
            Lead Follow-ups
          </h3>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-emerald-50/70 p-2.5">
              <p className="text-[10px] text-slate-500">Completed</p>
              <p className="text-base font-bold text-emerald-700">
                {leadFollowUps?.completed_in_period ?? 0}
              </p>
            </div>
            <div className="rounded-xl bg-blue-50/70 p-2.5">
              <p className="text-[10px] text-slate-500">Today</p>
              <p className="text-base font-bold text-blue-700">
                {leadFollowUps?.scheduled_today ?? 0}
              </p>
            </div>
            <div className="rounded-xl bg-rose-50/70 p-2.5">
              <p className="text-[10px] text-slate-500">Overdue</p>
              <p className="text-base font-bold text-rose-600">
                {leadFollowUps?.overdue_count ?? 0}
              </p>
            </div>
          </div>

          {leadOverdueItems.length > 0 && (
            <div className="mt-4 space-y-2">
              {leadOverdueItems.map((item, idx) => (
                <Link
                  key={item.id ?? item.lead_id ?? idx}
                  href={`/lead-view/${item.lead_id ?? item.id}`}
                  prefetch={false}
                  className="flex items-center justify-between gap-2 rounded-xl border border-rose-100 bg-rose-50/40 p-3 text-xs hover:bg-rose-50"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-900">
                      {item.customer_name || item.name || "-"}
                    </p>
                    <p className="truncate text-[10px] text-slate-500">
                      {[item.lead_code, item.phone, item.next_follow_up_date]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                  {typeof item.days_overdue === "number" && (
                    <span className="shrink-0 rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-semibold text-rose-700">
                      {item.days_overdue}d overdue
                    </span>
                  )}
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Order Follow-ups */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs sm:p-5">
          <h3 className="text-sm font-semibold text-slate-900">
            Order Follow-ups
          </h3>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-emerald-50/70 p-2.5">
              <p className="text-[10px] text-slate-500">Completed</p>
              <p className="text-base font-bold text-emerald-700">
                {orderFollowUps?.completed_in_period ?? 0}
              </p>
            </div>
            <div className="rounded-xl bg-blue-50/70 p-2.5">
              <p className="text-[10px] text-slate-500">Pending Today</p>
              <p className="text-base font-bold text-blue-700">
                {orderFollowUps?.pending_today ?? 0}
              </p>
            </div>
            <div className="rounded-xl bg-rose-50/70 p-2.5">
              <p className="text-[10px] text-slate-500">Overdue</p>
              <p className="text-base font-bold text-rose-600">
                {orderFollowUps?.overdue_count ?? 0}
              </p>
            </div>
          </div>

          {orderOverdueItems.length > 0 && (
            <div className="mt-4 space-y-2">
              {orderOverdueItems.map((item, idx) => (
                <Link
                  key={item.id ?? item.order_id ?? idx}
                  href={`/orders/${item.order_id ?? item.id}`}
                  prefetch={false}
                  className="flex items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50/40 p-3 text-xs hover:bg-amber-50"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-900">
                      {item.customer_name || item.name || "-"}
                    </p>
                    <p className="truncate text-[10px] text-slate-500">
                      {[item.reference_number, item.phone, item.scheduled_date]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                  {typeof item.days_overdue === "number" && (
                    <span className="shrink-0 rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-semibold text-rose-700">
                      {item.days_overdue}d overdue
                    </span>
                  )}
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
