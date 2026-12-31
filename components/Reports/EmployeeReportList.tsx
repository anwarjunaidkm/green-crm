"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import {
  ArrowDownUp,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Search,
  Users,
  X,
} from "lucide-react";

import { useEmployeePerformanceList } from "@/hooks/useReports";
import { useEmployeeFilters } from "@/hooks/useStaff";
import { formatCurrency, getInitials, toArray } from "@/lib/dashboardHelpers";
import type { EmployeePerformanceItem } from "@/types/report";

const PER_PAGE = 15;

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

export default function EmployeeReportList() {
  const router = useRouter();

  const [fromDate, setFromDate] = useState<Date | null>(null);
  const [toDate, setToDate] = useState<Date | null>(null);

  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [departmentId, setDepartmentId] = useState<string>("");
  const [designationId, setDesignationId] = useState<string>("");
  const [status, setStatus] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("revenue");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState<number>(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fromStr = formatDateYmd(fromDate);
  const toStr = formatDateYmd(toDate);

  const { data: filtersData } = useEmployeeFilters();
  const departments = filtersData?.departments ?? [];
  const designations = filtersData?.designations ?? [];

  const {
    data: response,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useEmployeePerformanceList({
    from: fromStr,
    to: toStr,
    search: debouncedSearch,
    department_id: departmentId,
    designation_id: designationId,
    status,
    sort_by: sortBy,
    sort_dir: sortDir,
    page,
    per_page: PER_PAGE,
  });

  const d = response?.data;
  const summary = d?.summary;
  const periodLabel = d?.period?.label;
  const employees = toArray<EmployeePerformanceItem>(d?.employees);
  const pagination = d?.pagination;
  const totalPages = pagination?.last_page ?? 1;
  const totalItems = pagination?.total ?? employees.length;

  const buildViewHref = (userId: number) => {
    const qs = new URLSearchParams();
    if (fromStr) qs.set("from", fromStr);
    if (toStr) qs.set("to", toStr);
    const query = qs.toString();
    return query ? `/reports/${userId}?${query}` : `/reports/${userId}`;
  };

  const handleResetFilters = () => {
    setFromDate(null);
    setToDate(null);
    setSearchInput("");
    setDebouncedSearch("");
    setDepartmentId("");
    setDesignationId("");
    setStatus("");
    setSortBy("revenue");
    setSortDir("desc");
    setPage(1);
  };

  return (
    <main className="mx-auto w-full max-w-[1600px] px-4 py-5 pb-24 sm:px-6 lg:px-8 lg:py-7 lg:pb-10">
      {/* HEADER */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-[20px] font-bold tracking-[-0.3px] text-slate-900 sm:text-[24px]">
              Employee Performance Reports
            </h1>
            {periodLabel && (
              <span className="inline-flex items-center rounded-full bg-[#edf8ef] px-2.5 py-0.5 text-[10px] font-semibold text-[#176b32]">
                {periodLabel}
              </span>
            )}
          </div>
          <p className="mt-0.5 text-[11px] text-slate-400">
            Click any employee to view detailed performance breakdown
          </p>
        </div>

        {/* DATE RANGE + REFRESH */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 shadow-xs">
            <CalendarDays size={13} className="shrink-0 text-slate-500" />
            <DatePicker
              selected={fromDate}
              onChange={(date: Date | null) => {
                setFromDate(date);
                setPage(1);
              }}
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
              onChange={(date: Date | null) => {
                setToDate(date);
                setPage(1);
              }}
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
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-xs transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={14}
              className={isFetching ? "animate-spin text-[#176b32]" : ""}
            />
          </button>
        </div>
      </div>

      {/* SUMMARY KPI CARDS */}
      <section className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 lg:gap-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_12px_rgba(15,40,20,0.03)]">
          <p className="text-[11px] font-medium text-slate-500">Employees</p>
          <p className="mt-1.5 text-xl font-bold text-slate-900">
            {summary?.total_employees ?? 0}
          </p>
          <p className="mt-1 text-[10px] font-semibold text-emerald-600">
            {summary?.active_employees ?? 0} active
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_12px_rgba(15,40,20,0.03)]">
          <p className="text-[11px] font-medium text-slate-500">
            Assigned Leads
          </p>
          <p className="mt-1.5 text-xl font-bold text-slate-900">
            {summary?.assigned_leads ?? 0}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_12px_rgba(15,40,20,0.03)]">
          <p className="text-[11px] font-medium text-slate-500">
            Converted Leads
          </p>
          <p className="mt-1.5 text-xl font-bold text-emerald-700">
            {summary?.converted_leads ?? 0}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_12px_rgba(15,40,20,0.03)]">
          <p className="text-[11px] font-medium text-slate-500">Total Orders</p>
          <p className="mt-1.5 text-xl font-bold text-slate-900">
            {summary?.orders_count ?? 0}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_12px_rgba(15,40,20,0.03)]">
          <p className="text-[11px] font-medium text-slate-500">
            Total Revenue
          </p>
          <p className="mt-1.5 truncate text-lg font-bold text-slate-900 sm:text-xl">
            {formatCurrency(summary?.total_revenue ?? 0)}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_12px_rgba(15,40,20,0.03)]">
          <p className="text-[11px] font-medium text-slate-500">
            Avg. Order Value
          </p>
          <p className="mt-1.5 truncate text-lg font-bold text-slate-900 sm:text-xl">
            {formatCurrency(summary?.average_order_value ?? 0)}
          </p>
        </div>
      </section>

      {/* FILTERS BAR */}
      <section className="mt-5 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-xs">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-6">
          {/* Search */}
          <div className="relative lg:col-span-2">
            <Search
              size={14}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search name, email, or phone..."
              className="h-9 w-full rounded-xl border border-slate-200 bg-white pl-8 pr-8 text-xs text-slate-800 outline-none focus:border-[#176b32]"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X size={13} />
              </button>
            )}
          </div>

          {/* Department */}
          <select
            value={departmentId}
            onChange={(e) => {
              setDepartmentId(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by department"
            className="h-9 rounded-xl border border-slate-200 bg-white px-2.5 text-xs text-slate-700 outline-none focus:border-[#176b32]"
          >
            <option value="">All Departments</option>
            {departments.map((dept) => (
              <option key={dept.id} value={dept.id}>
                {dept.department_name}
              </option>
            ))}
          </select>

          {/* Designation */}
          <select
            value={designationId}
            onChange={(e) => {
              setDesignationId(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by designation"
            className="h-9 rounded-xl border border-slate-200 bg-white px-2.5 text-xs text-slate-700 outline-none focus:border-[#176b32]"
          >
            <option value="">All Designations</option>
            {designations.map((desig) => (
              <option key={desig.id} value={desig.id}>
                {desig.designation_name}
              </option>
            ))}
          </select>

          {/* Status */}
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by status"
            className="h-9 rounded-xl border border-slate-200 bg-white px-2.5 text-xs text-slate-700 outline-none focus:border-[#176b32]"
          >
            <option value="">All Status</option>
            <option value="1">Active Only</option>
            <option value="0">Inactive Only</option>
          </select>

          {/* Sort */}
          <div className="flex items-center gap-1.5">
            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setPage(1);
              }}
              aria-label="Sort by"
              className="h-9 min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-2.5 text-xs text-slate-700 outline-none focus:border-[#176b32]"
            >
              <option value="revenue">Sort: Revenue</option>
              <option value="orders_count">Sort: Orders</option>
              <option value="assigned_leads">Sort: Assigned Leads</option>
              <option value="converted_leads">Sort: Converted Leads</option>
              <option value="completed_follow_ups">
                Sort: Completed Follow-ups
              </option>
              <option value="overdue_follow_ups">
                Sort: Overdue Follow-ups
              </option>
              <option value="name">Sort: Name</option>
            </select>

            <button
              type="button"
              onClick={() => {
                setSortDir((prev) => (prev === "desc" ? "asc" : "desc"));
                setPage(1);
              }}
              title={`Direction: ${sortDir.toUpperCase()}`}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            >
              <ArrowDownUp size={14} />
            </button>
          </div>
        </div>
      </section>

      {/* ERROR */}
      {isError && (
        <div className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-700">
          <p className="font-semibold">
            Failed to load employee performance report.
          </p>
          <p className="mt-1">
            {error instanceof Error ? error.message : "Please try again."}
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-2.5 inline-flex items-center gap-1 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
          >
            <RefreshCw size={12} /> Retry
          </button>
        </div>
      )}

      {/* LOADING SKELETON */}
      {isLoading && !response && (
        <div className="mt-5 space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
          {[...Array(6)].map((_, idx) => (
            <div
              key={idx}
              className="h-12 animate-pulse rounded-xl bg-slate-100"
            />
          ))}
        </div>
      )}

      {/* EMPTY STATE */}
      {!isLoading && !isError && employees.length === 0 && (
        <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <Users className="mx-auto h-9 w-9 text-slate-300" />
          <p className="mt-3 text-sm font-semibold text-slate-700">
            No employee performance records found
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Try adjusting your date range or filters.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-4 rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Reset Filters
          </button>
        </div>
      )}

      {/* DESKTOP TABLE */}
      {!isError && employees.length > 0 && (
        <div
          className={`mt-5 hidden overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs transition-opacity lg:block ${
            isFetching ? "opacity-60" : "opacity-100"
          }`}
        >
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 bg-[#fbfcfd] text-[11px] font-semibold text-slate-500">
                  <th className="px-4 py-3.5">Employee</th>
                  <th className="px-4 py-3.5">Department / Role</th>
                  <th className="px-4 py-3.5 text-center">Status</th>
                  <th className="px-4 py-3.5 text-right">Leads</th>
                  <th className="px-4 py-3.5 text-right">Converted</th>
                  <th className="px-4 py-3.5 text-right">Orders</th>
                  <th className="px-4 py-3.5 text-right">Follow-ups</th>
                  <th className="px-4 py-3.5 text-right">Overdue</th>
                  <th className="px-4 py-3.5 text-right">Revenue</th>
                  <th className="px-4 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {employees.map((emp) => {
                  const id = emp.user_id ?? emp.id ?? 0;
                  const href = buildViewHref(id);

                  return (
                    <tr
                      key={id}
                      onClick={() => router.push(href)}
                      className="cursor-pointer transition hover:bg-emerald-50/30"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-[#176b32]">
                            {getInitials(emp.name)}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-slate-900">
                              {emp.name}
                            </p>
                            <p className="truncate text-[10px] text-slate-400">
                              {emp.phone || emp.email || "-"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-700">
                          {resolveName(emp.department)}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          {resolveName(emp.designation)}
                        </p>
                      </td>

                      <td className="px-4 py-3 text-center">
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            emp.is_active
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {emp.is_active ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td className="px-4 py-3 text-right font-medium text-slate-700">
                        {emp.assigned_leads ?? 0}
                      </td>

                      <td className="px-4 py-3 text-right font-semibold text-emerald-700">
                        {emp.converted_leads ?? 0}
                      </td>

                      <td className="px-4 py-3 text-right font-medium text-slate-700">
                        {emp.orders_count ?? 0}
                      </td>

                      <td className="px-4 py-3 text-right font-medium text-slate-700">
                        {emp.completed_follow_ups ?? 0}
                      </td>

                      <td className="px-4 py-3 text-right">
                        <span
                          className={`font-semibold ${
                            (emp.overdue_follow_ups ?? 0) > 0
                              ? "text-rose-600"
                              : "text-slate-400"
                          }`}
                        >
                          {emp.overdue_follow_ups ?? 0}
                        </span>
                      </td>

                      <td className="px-4 py-3 text-right font-bold text-slate-900">
                        {formatCurrency(emp.revenue ?? 0)}
                      </td>

                      <td className="px-4 py-3 text-right">
                        <Link
                          href={href}
                          prefetch={false}
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#edf8ef] px-2.5 py-1 text-[11px] font-semibold text-[#176b32] hover:bg-emerald-100"
                        >
                          View
                          <ChevronRight size={12} />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MOBILE CARDS */}
      {!isError && employees.length > 0 && (
        <div
          className={`mt-4 space-y-2.5 transition-opacity lg:hidden ${
            isFetching ? "opacity-60" : "opacity-100"
          }`}
        >
          {employees.map((emp) => {
            const id = emp.user_id ?? emp.id ?? 0;
            const href = buildViewHref(id);

            return (
              <Link
                key={id}
                href={href}
                prefetch={false}
                className="block touch-manipulation rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-xs transition active:bg-slate-50"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-[#176b32]">
                      {getInitials(emp.name)}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-slate-900">
                        {emp.name}
                      </p>
                      <p className="truncate text-[10px] text-slate-500">
                        {resolveName(emp.designation)} ·{" "}
                        {resolveName(emp.department)}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[9px] font-semibold ${
                        emp.is_active
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {emp.is_active ? "Active" : "Inactive"}
                    </span>
                    <ChevronRight size={14} className="text-slate-400" />
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-4 gap-2 border-t border-slate-100 pt-2.5 text-center">
                  <div>
                    <p className="text-[9px] text-slate-400">Leads</p>
                    <p className="text-xs font-semibold text-slate-800">
                      {emp.assigned_leads ?? 0}
                    </p>
                  </div>
                  <div>
                    <p className="text-[9px] text-slate-400">Converted</p>
                    <p className="text-xs font-semibold text-emerald-700">
                      {emp.converted_leads ?? 0}
                    </p>
                  </div>
                  <div>
                    <p className="text-[9px] text-slate-400">Orders</p>
                    <p className="text-xs font-semibold text-slate-800">
                      {emp.orders_count ?? 0}
                    </p>
                  </div>
                  <div>
                    <p className="text-[9px] text-slate-400">Revenue</p>
                    <p className="truncate text-xs font-bold text-slate-900">
                      {formatCurrency(emp.revenue ?? 0)}
                    </p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {/* PAGINATION */}
      {totalPages > 1 && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 text-xs text-slate-500">
          <p>
            Page <span className="font-semibold text-slate-800">{page}</span> of{" "}
            <span className="font-semibold text-slate-800">{totalPages}</span> (
            {totalItems} employees)
          </p>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={page <= 1 || isFetching}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft size={14} />
            </button>

            <button
              type="button"
              disabled={page >= totalPages || isFetching}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
