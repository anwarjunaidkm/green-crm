"use client";

import { useState } from "react";
import Link from "next/link";
import {
  UserPlus,
  PhoneCall,
  CheckCircle2,
  Target,
  CalendarClock,
  AlertCircle,
  ChevronRight,
  PackageCheck,
} from "lucide-react";
import { useDashboard } from "@/hooks/useDashboard";
import {
  formatCurrency,
  formatDateYmd,
  getCurrentMonthRange,
  toArray,
} from "@/lib/dashboardHelpers";
import {
  DateRangeFilter,
  DashboardSkeleton,
  DashboardErrorBanner,
  CoreKpiCard,
  LeadProgressListCard,
  MonthlyRevenueChartCard,
  OrderPaymentSummaryCard,
} from "@/components/Home/DashboardWidgets";
import type {
  DashboardFollowUpItem,
  DashboardLeadPerformanceItem,
  DashboardMonthlyRevenueItem,
  DashboardOrderFollowUpItem,
} from "@/types/dashboard";
import type { User } from "@/types/auth";

interface StaffHomeProps {
  user: User;
}

function resolveFollowUpStatus(item: DashboardFollowUpItem): {
  label: string;
  color?: string;
} {
  if (item.status && typeof item.status === "object") {
    return {
      label: item.status.name || item.lead_status || "Pending",
      color: item.status.color || item.status_color,
    };
  }
  return {
    label:
      (typeof item.status === "string" && item.status) ||
      item.lead_status ||
      "Pending",
    color: item.status_color,
  };
}

export default function StaffHome({ user }: StaffHomeProps) {
  const [fromDate, setFromDate] = useState<Date | null>(
    () => getCurrentMonthRange().from,
  );
  const [toDate, setToDate] = useState<Date | null>(
    () => getCurrentMonthRange().to,
  );

  const {
    data: response,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useDashboard({
    from: formatDateYmd(fromDate),
    to: formatDateYmd(toDate),
  });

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
  const personalPerf = d.personal_performance;
  const orderSummary = d.order_summary;
  const conversion = d.conversion_summary;
  const todaysFollowUps = toArray<DashboardFollowUpItem>(d.todays_follow_ups);
  const overdueFollowUps = toArray<DashboardFollowUpItem>(
    d.overdue_lead_follow_ups,
  );
  const overdueCount =
    d.overdue_lead_follow_ups &&
    !Array.isArray(d.overdue_lead_follow_ups) &&
    typeof (d.overdue_lead_follow_ups as { count?: unknown }).count === "number"
      ? (d.overdue_lead_follow_ups as { count: number }).count
      : overdueFollowUps.length;
  const orderFollowUps = toArray<DashboardOrderFollowUpItem>(d.order_follow_ups);
  const orderFollowUpsCount =
    d.order_follow_ups &&
    !Array.isArray(d.order_follow_ups) &&
    typeof d.order_follow_ups.count === "number"
      ? d.order_follow_ups.count
      : orderFollowUps.length;
  const myLeadStatus = toArray<DashboardLeadPerformanceItem>(d.my_lead_status);
  const monthlyRevenue = toArray<DashboardMonthlyRevenueItem>(d.monthly_revenue);

  const totalRevenue =
    personalPerf?.total_revenue ?? orderSummary?.total_revenue ?? 0;
  const ordersCreated =
    personalPerf?.orders_count ?? orderSummary?.total_orders ?? 0;
  const thisMonthRevenue =
    personalPerf?.this_month_revenue ?? orderSummary?.this_month_revenue ?? 0;
  const todayRevenue =
    personalPerf?.today_revenue ?? orderSummary?.today_revenue ?? 0;
  const conversionRate =
    conversion?.conversion_rate ?? personalPerf?.conversion_rate ?? 0;
  const convertedLeads =
    conversion?.converted_leads ?? personalPerf?.converted_leads ?? 0;
  const totalLeads =
    conversion?.total_leads ??
    summary?.total_leads ??
    0;

  return (
    <main className="mx-auto w-full max-w-[1600px] px-4 py-5 pb-24 sm:px-6 lg:px-8 lg:py-7 lg:pb-10">
      {/* Header & Global From/To Filter */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-[20px] font-bold tracking-[-0.3px] text-slate-900 sm:text-[24px]">
              Staff Dashboard
            </h1>
            <span className="inline-flex items-center rounded-full bg-[#edf8ef] px-2.5 py-0.5 text-[10px] font-semibold text-[#176b32]">
              Personal View
            </span>
          </div>
          <p className="mt-0.5 text-[11px] text-slate-400">
            Welcome back, {user.name} · Personal leads, follow-ups &amp; performance
          </p>
        </div>

        <DateRangeFilter
          fromDate={fromDate}
          toDate={toDate}
          onFromChange={setFromDate}
          onToChange={setToDate}
          onRefresh={() => refetch()}
          isFetching={isFetching}
        />
      </div>

      {/* Section 1: MY CORE KPIS */}
      <div className="mt-5">
        <p className="mb-2.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#176b32]">
          My Core KPIs
        </p>
        <section
          className={`grid grid-cols-2 gap-3 md:grid-cols-4 lg:gap-4 ${
            isFetching ? "opacity-75 transition-opacity" : ""
          }`}
        >
          <CoreKpiCard
            icon={UserPlus}
            iconClass="bg-blue-50 text-blue-600"
            label="New Leads"
            value={summary?.new_leads ?? 0}
            badgeText="Active"
          />
          <CoreKpiCard
            icon={PhoneCall}
            iconClass="bg-emerald-50 text-emerald-600"
            label="Follow-ups"
            value={summary?.follow_ups ?? summary?.follow_ups_today ?? 0}
            badgeText="Today"
          />
          <CoreKpiCard
            icon={CheckCircle2}
            iconClass="bg-violet-50 text-violet-600"
            label="Confirmed"
            value={summary?.confirmed_leads ?? 0}
            badgeText="Order"
          />
          <CoreKpiCard
            icon={Target}
            iconClass="bg-amber-50 text-amber-600"
            label="Total Leads"
            value={summary?.total_leads ?? 0}
            badgeText="Pipeline"
          />
        </section>
      </div>

      {/* Section 2: PERSONAL PERFORMANCE & ALERTS */}
      <div className="mt-5">
        <p className="mb-2.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#176b32]">
          Personal Performance &amp; Alerts
        </p>
        <section className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:gap-4">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_12px_rgba(15,40,20,0.03)] sm:p-5">
            <p className="text-[11px] font-medium text-slate-500">
              Total Revenue Earned
            </p>
            <p className="mt-2 text-lg font-bold tracking-tight text-slate-900 sm:text-2xl">
              {formatCurrency(totalRevenue)}
            </p>
            <p className="mt-1.5 text-[11px] text-slate-500">
              {ordersCreated} {ordersCreated === 1 ? "order" : "orders"} created
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_12px_rgba(15,40,20,0.03)] sm:p-5">
            <p className="text-[11px] font-medium text-slate-500">
              This Month Revenue
            </p>
            <p className="mt-2 text-lg font-bold tracking-tight text-slate-900 sm:text-2xl">
              {formatCurrency(thisMonthRevenue)}
            </p>
            <p className="mt-1.5 text-[11px] font-medium text-emerald-600">
              Today: {formatCurrency(todayRevenue)}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_12px_rgba(15,40,20,0.03)] sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-medium text-slate-500">
                My Conversion Rate
              </p>
              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                Rate
              </span>
            </div>
            <p className="mt-2 text-lg font-bold tracking-tight text-slate-900 sm:text-2xl">
              {Number(conversionRate).toFixed(1)}%
            </p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-emerald-600 transition-all"
                style={{
                  width: `${Math.min(100, Math.max(0, Number(conversionRate) || 0))}%`,
                }}
              />
            </div>
            <p className="mt-1.5 text-[11px] text-slate-500">
              {convertedLeads} of {totalLeads} leads converted
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_12px_rgba(15,40,20,0.03)] sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-medium text-slate-500">
                Overdue Follow-ups
              </p>
              <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-600">
                Action
              </span>
            </div>
            <p className="mt-2 text-lg font-bold tracking-tight text-rose-600 sm:text-2xl">
              {overdueCount}
            </p>
            <p className="mt-1.5 text-[11px] text-slate-500">
              Missed before today
            </p>
          </div>
        </section>
      </div>

      {/* Section 3: Today's Follow-ups & My Lead Status */}
      <div className="mt-5 grid grid-cols-1 gap-4 xl:grid-cols-2">
        {/* Today's Follow-ups */}
        <div className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_12px_rgba(15,40,20,0.03)] sm:p-5">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 sm:text-base">
                Today&apos;s Follow-ups
              </h3>
              <p className="text-xs text-slate-500">
                {todaysFollowUps.length}{" "}
                {todaysFollowUps.length === 1 ? "follow-up" : "follow-ups"}{" "}
                scheduled today
              </p>
            </div>
            <Link
              href="/leads/follow-ups"
              className="inline-flex items-center gap-0.5 text-xs font-semibold text-emerald-600 hover:text-emerald-700"
            >
              View All
              <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {todaysFollowUps.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 py-10 text-center">
              <CalendarClock className="h-8 w-8 text-slate-300" />
              <p className="mt-2 text-xs font-medium text-slate-600">
                No follow-ups scheduled for today
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {todaysFollowUps.map((item) => {
                const { label, color } = resolveFollowUpStatus(item);
                const displayName =
                  item.customer_name || item.name || "Unnamed Lead";
                const metaParts = [
                  item.lead_code,
                  item.phone,
                  item.next_follow_up_time || item.next_follow_up,
                ].filter(Boolean);

                return (
                  <Link
                    key={item.id}
                    href={`/lead-view/${item.id}`}
                    className="flex items-start justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/50 p-3 transition hover:border-emerald-200 hover:bg-emerald-50/30"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {displayName}
                      </p>
                      {metaParts.length > 0 && (
                        <p className="mt-0.5 truncate text-xs text-slate-500">
                          {metaParts.join(" · ")}
                        </p>
                      )}
                      {item.remarks && (
                        <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                          {item.remarks}
                        </p>
                      )}
                    </div>
                    <span
                      className="shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                      style={{
                        backgroundColor: color ? `${color}18` : "#eff6ff",
                        color: color || "#2563eb",
                      }}
                    >
                      {label}
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* My Lead Status */}
        <LeadProgressListCard
          title="My Lead Status"
          subtitle="Current lead overview"
          actionHref="/leads"
          actionLabel="View Leads"
          items={myLeadStatus}
        />
      </div>

      {/* Section 4: Overdue Lead Follow-ups & Order Follow-ups */}
      <div className="mt-5 grid grid-cols-1 gap-4 xl:grid-cols-2">
        {/* Overdue Lead Follow-ups */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_12px_rgba(15,40,20,0.03)] sm:p-5">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 sm:text-base">
                Overdue Lead Follow-ups
              </h3>
              <p className="text-xs text-slate-500">
                Incomplete follow-ups scheduled before today
              </p>
            </div>
            <span className="shrink-0 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-600">
              {overdueCount} Overdue
            </span>
          </div>

          {overdueFollowUps.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 py-8 text-center">
              <AlertCircle className="h-7 w-7 text-slate-300" />
              <p className="mt-2 text-xs font-medium text-slate-600">
                No overdue follow-ups
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {overdueFollowUps.map((item) => {
                const displayName =
                  item.customer_name || item.name || "Unnamed Lead";
                const dueLabel =
                  item.next_follow_up ||
                  [item.next_follow_up_date, item.next_follow_up_time]
                    .filter(Boolean)
                    .join(", ");
                const metaParts = [
                  item.lead_code,
                  item.phone,
                  dueLabel ? `Due: ${dueLabel}` : null,
                ].filter(Boolean);

                return (
                  <Link
                    key={item.id}
                    href={`/lead-view/${item.id}`}
                    className="flex flex-col justify-between gap-2 rounded-xl border border-rose-100 bg-rose-50/40 p-3.5 transition hover:border-rose-200 hover:bg-rose-50/70 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {displayName}
                      </p>
                      {metaParts.length > 0 && (
                        <p className="mt-0.5 truncate text-xs text-slate-500">
                          {metaParts.join(" · ")}
                        </p>
                      )}
                      {item.remarks && (
                        <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                          {item.remarks}
                        </p>
                      )}
                    </div>
                    {typeof item.days_overdue === "number" && (
                      <span className="w-fit shrink-0 rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700">
                        {item.days_overdue}{" "}
                        {item.days_overdue === 1 ? "day" : "days"} overdue
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Order Follow-ups */}
        <div className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_12px_rgba(15,40,20,0.03)] sm:p-5">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 sm:text-base">
                Order Follow-ups
              </h3>
              <p className="text-xs text-slate-500">
                {orderFollowUpsCount}{" "}
                {orderFollowUpsCount === 1 ? "order follow-up" : "order follow-ups"}{" "}
                requiring attention
              </p>
            </div>
            <Link
              href="/orders/follow-ups"
              className="inline-flex items-center gap-0.5 text-xs font-semibold text-emerald-600 hover:text-emerald-700"
            >
              View All
              <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {orderFollowUps.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 py-8 text-center">
              <PackageCheck className="h-7 w-7 text-slate-300" />
              <p className="mt-2 text-xs font-medium text-slate-600">
                No order follow-ups pending
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {orderFollowUps.map((item) => {
                const statusName =
                  typeof item.status === "object"
                    ? item.status?.name
                    : item.status;
                const typeLabel = item.followup_type
                  ? item.followup_type.replace(/_/g, " ")
                  : null;
                const scheduledLabel = [
                  item.scheduled_date,
                  item.scheduled_time,
                ]
                  .filter(Boolean)
                  .join(", ");
                const metaParts = [
                  item.reference_number,
                  item.phone,
                  scheduledLabel ? `Scheduled: ${scheduledLabel}` : null,
                ].filter(Boolean);

                return (
                  <Link
                    key={item.id}
                    href={`/orders/${item.order_id}`}
                    className={`flex flex-col justify-between gap-2 rounded-xl border p-3.5 transition sm:flex-row sm:items-center ${
                      item.is_overdue
                        ? "border-amber-200/80 bg-amber-50/40 hover:border-amber-300 hover:bg-amber-50/70"
                        : "border-slate-100 bg-slate-50/50 hover:border-emerald-200 hover:bg-emerald-50/30"
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {item.customer_name || "Customer"}
                        </p>
                        {typeLabel && (
                          <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium capitalize text-slate-600">
                            {typeLabel}
                          </span>
                        )}
                      </div>
                      {metaParts.length > 0 && (
                        <p className="mt-0.5 truncate text-xs text-slate-500">
                          {metaParts.join(" · ")}
                        </p>
                      )}
                      {item.remarks && (
                        <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                          {item.remarks}
                        </p>
                      )}
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                      {item.is_overdue &&
                        typeof item.days_overdue === "number" &&
                        item.days_overdue > 0 && (
                          <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-semibold text-rose-700">
                            {item.days_overdue}d overdue
                          </span>
                        )}
                      {statusName && (
                        <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-medium text-blue-700">
                          {statusName}
                        </span>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Section 5: My Monthly Revenue & My Order & Payment Summary */}
      <div className="mt-5 grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <MonthlyRevenueChartCard
          title="My Monthly Revenue"
          subtitle="Last 6 months personal orders & revenue"
          items={monthlyRevenue}
          totalAmount={totalRevenue}
        />

        <OrderPaymentSummaryCard
          title="My Order & Payment Summary"
          subtitle="Your orders by status & payment split"
          orderSummary={orderSummary}
        />
      </div>
    </main>
  );
}
