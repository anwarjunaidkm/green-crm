"use client";

import Link from "next/link";
import { AlertCircle, ArrowLeft, RefreshCw } from "lucide-react";

import UpdateOrderStatus from "@/components/Orders/UpdateOrderStatus";
import { useOrderFilters, useViewOrder } from "@/hooks/useOrders";

interface UpdateOrderStatusContainerProps {
  orderId: string;
}

export default function UpdateOrderStatusContainer({
  orderId,
}: UpdateOrderStatusContainerProps) {
  const {
    data: order,
    isLoading: isLoadingOrder,
    isError,
    error,
    refetch,
  } = useViewOrder(orderId);

  const { data: filtersData, isLoading: isLoadingFilters } = useOrderFilters();
  const statuses = filtersData?.order_statuses ?? [];

  if (isLoadingOrder || isLoadingFilters) {
    return (
      <div className="min-h-full animate-pulse bg-[#f6f8fc]">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex h-[60px] max-w-[1100px] items-center px-4 sm:px-6 lg:h-[68px]">
            <div className="mr-3 h-9 w-9 rounded-lg bg-slate-100" />
            <div className="space-y-1.5">
              <div className="h-4 w-36 rounded bg-slate-200" />
              <div className="hidden h-2.5 w-48 rounded bg-slate-100 lg:block" />
            </div>
          </div>
        </header>
        <div className="mx-auto max-w-[1100px] px-4 py-6 sm:px-6">
          <div className="h-72 rounded-2xl border border-slate-200 bg-white p-5" />
        </div>
      </div>
    );
  }

  if (isError || !order) {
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
              href={`/orders/${orderId}`}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft size={13} /> Back to Order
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

  return (
    <UpdateOrderStatus orderId={orderId} order={order} statuses={statuses} />
  );
}
