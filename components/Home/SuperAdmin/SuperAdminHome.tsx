"use client";

import { useState } from "react";
import Link from "next/link";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import {
  CalendarDays,
  CheckCircle2,
  CircleUserRound,
  Phone,
  Users,
} from "lucide-react";

import {
  CoreKpiCard,
  DashboardErrorBanner,
  DashboardSkeleton,
  LeadProgressListCard,
  MonthlyRevenueChartCard,
  MonthYearFilter,
  OrderPaymentSummaryCard,
} from "@/components/Home/DashboardWidgets";
import { useDashboard, useStaffLeaderboard } from "@/hooks/useDashboard";
import { formatCurrency, getInitials, toArray } from "@/lib/dashboardHelpers";
import type { DashboardLeaderboardItem } from "@/types/dashboard";
import type { User } from "@/types/auth";

function formatDateYmd(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

interface SuperAdminHomeProps {
  user: User;
}

export default function SuperAdminHome({ user }: SuperAdminHomeProps) {
  const now = new Date();
  const [month, setMonth] = useState<number>(now.getMonth() + 1);
  const [year, setYear] = useState<number>(now.getFullYear());
  const [leaderboardDate, setLeaderboardDate] = useState<Date | null>(
    () => new Date(),
  );

  const { data: response, isLoading, isError, error, refetch, isFetching } =
    useDashboard({ month, year });

  const {
    data: leaderboardRes,
    isLoading: isLeaderboardLoading,
    isFetching: isLeaderboardFetching,
    isError: isLeaderboardError,
  } = useStaffLeaderboard(
    leaderboardDate ? formatDateYmd(leaderboardDate) : undefined,
  );

  if (isLoading && !response) {
    return <DashboardSkeleton />;
  }

  if (isError && !response) {
    return (
      <DashboardErrorBanner
        message={error instanceof Error ? error.message : undefined}
        onRetry={() => refetch()}
      />
    );
  }

  const d = response?.data ?? {};
  const summary = d.summary_cards;
  const todays = d.todays_overview;
  const orderSummary = d.order_summary;
  const payment = orderSummary?.payment_summary;
  const conversion = d.conversion_summary;
  const leadPerformance = d.lead_performance ?? [];
  const monthlyRevenue = d.monthly_revenue ?? [];
  const leaderboard = toArray<DashboardLeaderboardItem>(
    leaderboardRes?.data?.staff_leaderboard,
  );
  const leaderboardPeriodLabel = leaderboardRes?.data?.period?.label;
  const inventory = d.inventory_alerts;
  const lowStockProducts = inventory?.low_stock_products ?? [];
  const teamMembers = d.team_members ?? [];
  const recentLeads = d.recent_leads ?? [];

  return (
    <main className="mx-auto w-full max-w-[1600px] px-4 py-5 pb-24 sm:px-6 lg:px-8 lg:py-7 lg:pb-10">
      {/* ================= TOP HEADER + GLOBAL MONTH/YEAR FILTER ================= */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-[20px] font-bold tracking-[-0.3px] text-slate-900 sm:text-[24px]">
              Super Admin Dashboard
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#edf8ef] px-2.5 py-0.5 text-[10px] font-semibold text-[#176b32]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#176b32]" />
              Live Overview
            </span>
          </div>
          <p className="mt-0.5 text-[11px] text-slate-400">
            Welcome back, {user.name} · Company-wide CRM &amp; order insights
          </p>
        </div>

        <MonthYearFilter
          month={month}
          year={year}
          onMonthChange={setMonth}
          onYearChange={setYear}
          onRefresh={() => refetch()}
          isFetching={isFetching}
        />
      </div>

      {/* ================= CORE CRM KPIS ================= */}
      <div className="mt-5">
        <p className="mb-2.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#176b32]">
          Core CRM KPIs
        </p>

        <section
          className={`grid grid-cols-2 gap-3 md:grid-cols-4 lg:gap-4 ${
            isFetching ? "opacity-75 transition-opacity" : ""
          }`}
        >
          <CoreKpiCard
            icon={Users}
            iconClass="bg-blue-50 text-blue-600"
            label="Total Leads"
            value={summary?.total_leads ?? 0}
            badgeText={`+${summary?.new_leads ?? 0} new`}
          />
          <CoreKpiCard
            icon={CircleUserRound}
            iconClass="bg-violet-50 text-violet-600"
            label="Total Staff"
            value={summary?.total_staff ?? 0}
            badgeText={`+${summary?.active_staff ?? 0} active`}
          />
          <CoreKpiCard
            icon={Phone}
            iconClass="bg-amber-50 text-amber-600"
            label="Follow-ups"
            value={summary?.follow_ups ?? 0}
            badgeText={`+${summary?.follow_ups_today ?? 0} today`}
          />
          <CoreKpiCard
            icon={CheckCircle2}
            iconClass="bg-emerald-50 text-emerald-600"
            label="Confirmed Leads"
            value={summary?.confirmed_leads ?? 0}
            badgeText={`+${summary?.orders_count ?? 0} orders`}
          />
        </section>
      </div>

      {/* ================= REVENUE & CONVERSION ================= */}
      <div className="mt-5">
        <p className="mb-2.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#176b32]">
          Revenue &amp; Conversion
        </p>

        <section
          className={`grid grid-cols-2 gap-3 md:grid-cols-4 lg:gap-4 ${
            isFetching ? "opacity-75 transition-opacity" : ""
          }`}
        >
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_12px_rgba(15,40,20,0.03)] sm:p-5">
            <p className="text-[11px] font-medium text-slate-500">
              Total Revenue
            </p>
            <p className="mt-2 text-lg font-bold text-slate-900 sm:text-xl">
              {formatCurrency(orderSummary?.total_revenue)}
            </p>
            <p className="mt-1.5 text-[10px] text-slate-400">
              {orderSummary?.total_orders ?? 0} total orders
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_12px_rgba(15,40,20,0.03)] sm:p-5">
            <p className="text-[11px] font-medium text-slate-500">
              This Month Revenue
            </p>
            <p className="mt-2 text-lg font-bold text-slate-900 sm:text-xl">
              {formatCurrency(orderSummary?.this_month_revenue)}
            </p>
            <p className="mt-1.5 text-[10px] font-medium text-emerald-600">
              Today: {formatCurrency(orderSummary?.today_revenue)}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_12px_rgba(15,40,20,0.03)] sm:p-5">
            <p className="text-[11px] font-medium text-slate-500">
              Average Order Value
            </p>
            <p className="mt-2 text-lg font-bold text-slate-900 sm:text-xl">
              {formatCurrency(orderSummary?.average_order_value)}
            </p>
            <p className="mt-1.5 truncate text-[10px] text-slate-400">
              Paid: {formatCurrency(payment?.paid_amount)} · Unpaid:{" "}
              {formatCurrency(payment?.unpaid_amount)}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_12px_rgba(15,40,20,0.03)] sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-[11px] font-medium text-slate-500">
                Lead → Order Conversion
              </p>
              <span className="rounded-full bg-[#edf8ef] px-2 py-0.5 text-[9px] font-semibold text-[#176b32]">
                Rate
              </span>
            </div>
            <p className="mt-2 text-lg font-bold text-slate-900 sm:text-xl">
              {conversion?.conversion_rate ?? 0}%
            </p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-[#176b32]"
                style={{
                  width: `${Math.min(100, Math.max(0, Number(conversion?.conversion_rate ?? 0)))}%`,
                }}
              />
            </div>
            <p className="mt-1.5 text-[10px] text-slate-400">
              {conversion?.converted_leads ?? 0} of{" "}
              {conversion?.total_leads ?? 0} leads converted
            </p>
          </div>
        </section>
      </div>

      {/* ================= TODAY'S OVERVIEW + LEAD PERFORMANCE ================= */}
      <section className="mt-5 grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.45fr)] xl:gap-5">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_12px_rgba(15,40,20,0.03)] sm:p-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Today&apos;s Overview
              </h3>
              <p className="mt-0.5 text-[10px] text-slate-400">
                CRM activity today
              </p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e7f3e9] text-[#176b32]">
              <CalendarDays size={17} />
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <TodayBox
              value={todays?.today_created_leads ?? 0}
              label="Today Created"
              sublabel="Leads registered today"
            />
            <TodayBox
              value={todays?.today_updated_leads ?? 0}
              label="Today Updated"
              sublabel="Leads active today"
            />
            <TodayBox
              value={todays?.today_order_confirmed ?? 0}
              label="Today Order Confirmed"
              sublabel="Orders confirmed"
            />
            <TodayBox
              value={todays?.total_leads ?? 0}
              label="Total Leads"
              sublabel="All pipeline leads"
            />
          </div>
        </div>

        <LeadProgressListCard
          title="Lead Performance"
          subtitle="Current lead status across the business"
          actionHref="/leads"
          actionLabel="View Leads ›"
          items={leadPerformance}
        />
      </section>

      {/* ================= MONTHLY REVENUE + ORDER & PAYMENT SUMMARY ================= */}
      <section className="mt-5 grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] xl:gap-5">
        <MonthlyRevenueChartCard
          title="Monthly Revenue"
          subtitle="Last 6 months · orders & revenue"
          items={monthlyRevenue}
          totalAmount={orderSummary?.total_revenue}
        />

        <OrderPaymentSummaryCard
          title="Order & Payment Summary"
          subtitle="Fulfillment statuses & payment split"
          orderSummary={orderSummary}
        />
      </section>

      {/* ================= STAFF LEADERBOARD + INVENTORY ALERTS ================= */}
      <section className="mt-5 grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] xl:gap-5">
        {/* STAFF LEADERBOARD */}
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_2px_12px_rgba(15,40,20,0.03)]">
          <div className="flex flex-col justify-between gap-2.5 border-b border-slate-100 px-4 py-4 sm:flex-row sm:items-center sm:px-5">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Staff Leaderboard
              </h3>
              <p className="mt-0.5 text-[10px] text-slate-400">
                Ranked by revenue, orders, and converted leads
                {leaderboardPeriodLabel ? ` · ${leaderboardPeriodLabel}` : ""}
              </p>
            </div>

            <div className="inline-flex h-8 w-fit items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 shadow-xs focus-within:border-[#176b32] focus-within:ring-1 focus-within:ring-[#176b32]/20">
              <CalendarDays size={13} className="shrink-0 text-slate-500" />
              <DatePicker
                selected={leaderboardDate}
                onChange={(date: Date | null) => setLeaderboardDate(date)}
                dateFormat="dd MMM yyyy"
                maxDate={new Date()}
                isClearable
                placeholderText="Select date"
                className="w-[115px] cursor-pointer bg-transparent pr-5 text-[11px] font-medium text-slate-700 outline-none placeholder:text-slate-400"
                popperPlacement="bottom-end"
              />
            </div>
          </div>

          <div
            className={`overflow-x-auto ${
              isLeaderboardFetching ? "opacity-60 transition-opacity" : ""
            }`}
          >
            <table className="w-full min-w-[460px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] font-semibold text-slate-400">
                  <th className="px-4 py-3">#</th>
                  <th className="px-4 py-3">Staff</th>
                  <th className="px-4 py-3 text-right">Leads</th>
                  <th className="px-4 py-3 text-right">Orders</th>
                  <th className="px-4 py-3 text-right">Conv. %</th>
                  <th className="px-4 py-3 text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {isLeaderboardLoading ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-8 text-center text-xs text-slate-400"
                    >
                      Loading leaderboard...
                    </td>
                  </tr>
                ) : isLeaderboardError ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-8 text-center text-xs text-rose-500"
                    >
                      Failed to load staff leaderboard
                    </td>
                  </tr>
                ) : leaderboard.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-8 text-center text-xs text-slate-400"
                    >
                      No leaderboard data available
                    </td>
                  </tr>
                ) : (
                  leaderboard.map((row, idx) => (
                    <tr key={row.user_id ?? row.id ?? idx}>
                      <td className="px-4 py-3 text-slate-400">{idx + 1}</td>
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        {row.name}
                      </td>
                      <td className="px-4 py-3 text-right text-slate-600">
                        {row.assigned_leads ?? 0}
                      </td>
                      <td className="px-4 py-3 text-right text-slate-600">
                        {row.orders_count ?? 0}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-[#176b32]">
                        {row.conversion_rate ?? 0}%
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-slate-900">
                        {formatCurrency(row.revenue)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* INVENTORY ALERTS */}
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_2px_12px_rgba(15,40,20,0.03)]">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4 sm:px-5">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Inventory Alerts
              </h3>
              <p className="mt-0.5 text-[10px] text-slate-400">
                Products at or below threshold (
                {inventory?.low_stock_threshold ?? 10} units)
              </p>
            </div>

            <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-[10px] font-semibold text-red-600">
              {inventory?.out_of_stock_count ?? 0} Out of Stock
            </span>
          </div>

          <div className="space-y-2.5 p-4 sm:p-5">
            {lowStockProducts.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-400">
                All products are above low stock threshold
              </p>
            ) : (
              lowStockProducts.map((prod) => {
                const stock = Number(prod.stock ?? prod.initial_stock ?? 0);
                const isOut = stock <= 0;

                return (
                  <Link
                    key={prod.id}
                    href={`/products/${prod.id}/edit`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-[#fbfcfd] px-3.5 py-2.5 transition hover:border-slate-200"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-slate-900">
                        {prod.name}
                      </p>
                      <p className="mt-0.5 font-mono text-[10px] text-slate-400">
                        {prod.item_code || prod.sku || "-"}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                        isOut
                          ? "bg-red-50 text-red-600"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {isOut ? "Out of stock" : `${stock} left`}
                    </span>
                  </Link>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* ================= TEAM MEMBERS + RECENT LEADS ================= */}
      <section className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-5">
        {/* TEAM MEMBERS */}
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_2px_12px_rgba(15,40,20,0.03)]">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4 sm:px-5">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Team Members
              </h3>
              <p className="mt-0.5 text-[10px] text-slate-400">
                Staff member directory
              </p>
            </div>
            <Link
              href="/staff"
              className="text-[11px] font-semibold text-[#176b32] hover:underline"
            >
              View All
            </Link>
          </div>

          <div className="px-4 sm:px-5">
            {teamMembers.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-400">
                No team members found
              </p>
            ) : (
              teamMembers.map((member) => (
                <Link
                  key={member.id}
                  href="/staff"
                  className="flex items-center gap-3 border-b border-slate-100 py-3.5 transition hover:bg-slate-50/60 last:border-0"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#e5f2e7] text-xs font-bold text-[#176b32]">
                    {getInitials(member.name)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-slate-900">
                      {member.name}
                    </p>
                    <p className="mt-0.5 truncate text-[10px] text-slate-400">
                      {member.designation || member.role || "-"}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[9px] font-semibold ${
                      member.is_active !== false
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {member.is_active !== false ? "Active" : "Inactive"}
                  </span>
                </Link>
              ))
            )}
          </div>
        </div>

        {/* RECENT LEADS */}
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_2px_12px_rgba(15,40,20,0.03)]">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4 sm:px-5">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Recent Leads
              </h3>
              <p className="mt-0.5 text-[10px] text-slate-400">
                Latest leads added to pipeline
              </p>
            </div>
            <Link
              href="/leads"
              className="text-[11px] font-semibold text-[#176b32] hover:underline"
            >
              View All
            </Link>
          </div>

          <div className="px-4 sm:px-5">
            {recentLeads.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-400">
                No recent leads available
              </p>
            ) : (
              recentLeads.map((lead) => {
                const statusObj =
                  typeof lead.status === "object" && lead.status !== null
                    ? lead.status
                    : null;
                const statusLabel =
                  statusObj?.name ||
                  (typeof lead.status === "string" ? lead.status : "") ||
                  lead.lead_status ||
                  "-";
                const statusColor =
                  statusObj?.color || lead.status_color || "#0D9488";
                const leadName = lead.customer_name || lead.name || "-";
                const channel = lead.channel || lead.source || "-";

                return (
                  <Link
                    key={lead.id}
                    href={`/lead-view/${lead.id}`}
                    className="flex items-center gap-3 border-b border-slate-100 py-3.5 transition hover:bg-slate-50/60 last:border-0"
                  >
                    <div
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                      style={{ backgroundColor: statusColor }}
                    >
                      {getInitials(leadName)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-slate-900">
                        {leadName}
                      </p>
                      <p className="mt-0.5 truncate text-[10px] text-slate-400">
                        {lead.lead_code ? `${lead.lead_code} · ` : ""}
                        {channel}
                      </p>
                    </div>
                    <span
                      className="shrink-0 rounded-full px-2.5 py-0.5 text-[9px] font-semibold"
                      style={{
                        backgroundColor: `${statusColor}18`,
                        color: statusColor,
                      }}
                    >
                      {statusLabel}
                    </span>
                  </Link>
                );
              })
            )}
          </div>
        </div>
      </section>
    </main>
  );
}

function TodayBox({
  value,
  label,
  sublabel,
}: {
  value: number | string;
  label: string;
  sublabel: string;
}) {
  return (
    <div className="rounded-xl border border-slate-100 bg-[#fafcfa] p-3.5">
      <p className="text-xl font-bold text-slate-900">{value}</p>
      <p className="mt-1.5 text-[11px] font-semibold text-slate-700">{label}</p>
      <p className="mt-0.5 text-[9px] text-slate-400">{sublabel}</p>
    </div>
  );
}
