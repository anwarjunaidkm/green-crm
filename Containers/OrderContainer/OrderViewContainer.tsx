"use client";

import Link from "next/link";
import { AlertCircle, ArrowLeft, RefreshCw } from "lucide-react";

import OrderView from "@/components/Orders/OrderView";
import { useViewOrder } from "@/hooks/useOrders";

interface OrderViewContainerProps {
  orderId: string;
}

export default function OrderViewContainer({
  orderId,
}: OrderViewContainerProps) {
  const { data, isLoading, isError, error, refetch } = useViewOrder(orderId);

  if (isLoading) {
    return (
      <div className="min-h-full animate-pulse bg-[#f6f8fc] pb-8">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex h-[60px] max-w-[1200px] items-center justify-between px-4 sm:px-6 lg:h-[68px]">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-slate-100" />
              <div className="space-y-1.5">
                <div className="h-4 w-28 rounded bg-slate-200" />
                <div className="hidden h-2.5 w-44 rounded bg-slate-100 sm:block" />
              </div>
            </div>
            <div className="flex gap-2">
              <div className="h-9 w-16 rounded-xl bg-slate-100" />
              <div className="h-9 w-16 rounded-xl bg-slate-100" />
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[1200px] space-y-5 px-4 py-4 sm:px-6 lg:py-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="h-14 w-14 rounded-full bg-slate-200" />
              <div className="flex-1 space-y-2">
                <div className="h-5 w-40 rounded bg-slate-200" />
                <div className="h-3 w-56 rounded bg-slate-100" />
              </div>
            </div>
          </div>
          <div className="h-48 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm" />
        </main>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="min-h-full bg-[#f6f8fc] p-6">
        <div className="mx-auto max-w-lg rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
          <AlertCircle size={28} className="mx-auto text-red-500" />
          <h2 className="mt-3 text-sm font-semibold text-red-900">
            Failed to load order details
          </h2>
          <p className="mt-1 text-xs text-red-600">
            {error instanceof Error
              ? error.message
              : "Could not retrieve order information."}
          </p>
          <div className="mt-4 flex items-center justify-center gap-2">
            <Link
              href="/orders"
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft size={13} /> Back to Orders
            </Link>
            <button
              type="button"
              onClick={() => refetch()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700"
            >
              <RefreshCw size={13} /> Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return <OrderView order={data} />;
}
