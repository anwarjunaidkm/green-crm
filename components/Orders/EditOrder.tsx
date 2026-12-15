"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  IndianRupee,
  MapPin,
  MessageSquare,
  Package,
  RefreshCw,
  Save,
} from "lucide-react";

import {
  useOrderFilters,
  useUpdateOrder,
  useViewOrder,
} from "@/hooks/useOrders";
import type { OrderFiltersData, ViewOrderData } from "@/types/order";

interface EditOrderProps {
  orderId: string;
}

interface EditOrderFormState {
  quantity: string;
  unit_price: string;
  discount: string;
  total_price: string;
  delivery_address: string;
  payment_method: string;
  payment_status: string;
  remarks: string;
}

export default function EditOrder({ orderId }: EditOrderProps) {
  const {
    data: order,
    isLoading: isLoadingOrder,
    isError,
    error,
    refetch,
  } = useViewOrder(orderId);

  const { data: filtersData, isLoading: isLoadingFilters } = useOrderFilters();
  const filters: OrderFiltersData = filtersData || {
    products: [],
    order_statuses: [],
    payment_methods: [],
    payment_statuses: [],
  };

  if (isLoadingOrder) {
    return (
      <div className="min-h-full bg-[#f8fafc] pb-24 lg:pb-12">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex h-[64px] max-w-[960px] items-center px-4 sm:px-6 lg:h-[72px]">
            <Link
              href={`/orders/${orderId}`}
              className="mr-3 flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100"
            >
              <ArrowLeft size={19} />
            </Link>
            <div className="h-5 w-36 animate-pulse rounded bg-slate-200" />
          </div>
        </header>

        <main className="mx-auto max-w-[960px] px-4 pt-6 sm:px-6">
          <div className="animate-pulse space-y-5 rounded-2xl border border-slate-200 bg-white p-6">
            <div className="h-5 w-40 rounded bg-slate-200" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="h-11 rounded-xl bg-slate-100" />
              <div className="h-11 rounded-xl bg-slate-100" />
              <div className="h-11 rounded-xl bg-slate-100" />
              <div className="h-11 rounded-xl bg-slate-100" />
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (isError || !order) {
    return (
      <div className="min-h-full bg-[#f8fafc] p-6">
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
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Back to Orders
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
    <EditOrderForm
      key={String(order.order_details.id)}
      order={order}
      filters={filters}
      isLoadingFilters={isLoadingFilters}
    />
  );
}

function EditOrderForm({
  order,
  filters,
  isLoadingFilters,
}: {
  order: ViewOrderData;
  filters: OrderFiltersData;
  isLoadingFilters: boolean;
}) {
  const router = useRouter();
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const details = order.order_details;

  const [form, setForm] = useState<EditOrderFormState>({
    quantity: String(details.quantity ?? 1),
    unit_price: details.unit_price ?? "",
    discount: details.discount ?? "0",
    total_price: details.total_price ?? "",
    delivery_address: details.delivery_address || "",
    payment_method: details.payment_method || "",
    payment_status: details.payment_status || "",
    remarks: details.remarks || "",
  });

  const [pricingTouched, setPricingTouched] = useState(false);
  const [totalManuallyEdited, setTotalManuallyEdited] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSuccess, setIsSuccess] = useState(false);

  const updateOrderMutation = useUpdateOrder();
  const isSaving = updateOrderMutation.isPending;

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const qtyNum = Math.max(0, Number(form.quantity) || 0);
  const unitPriceNum = Math.max(0, Number(form.unit_price) || 0);
  const discountNum = Math.max(0, Number(form.discount) || 0);
  const computedTotal = Math.max(0, qtyNum * unitPriceNum - discountNum);

  const effectiveTotalPrice = totalManuallyEdited
    ? form.total_price
    : pricingTouched
      ? computedTotal.toFixed(2)
      : form.total_price || computedTotal.toFixed(2);

  const effectivePaymentMethod =
    form.payment_method || filters.payment_methods[0]?.value || "";
  const effectivePaymentStatus =
    form.payment_status || filters.payment_statuses[0]?.value || "";

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    const { name, value } = e.target;

    if (name === "total_price") {
      setTotalManuallyEdited(true);
    } else if (
      name === "quantity" ||
      name === "unit_price" ||
      name === "discount"
    ) {
      setPricingTouched(true);
      setTotalManuallyEdited(false);
    }

    setForm((prev) => ({ ...prev, [name]: value }));

    if (errors[name] || errors.form) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        delete next.form;
        return next;
      });
    }
  };

  const validate = () => {
    const nextErrors: Record<string, string> = {};

    if (!form.quantity || Number(form.quantity) < 1) {
      nextErrors.quantity = "Quantity must be at least 1";
    }
    if (form.unit_price === "" || Number(form.unit_price) < 0) {
      nextErrors.unit_price = "Enter a valid unit price";
    }
    if (effectiveTotalPrice === "" || Number(effectiveTotalPrice) < 0) {
      nextErrors.total_price = "Enter a valid total price";
    }
    if (!form.delivery_address.trim()) {
      nextErrors.delivery_address = "Delivery address is required";
    }
    if (!effectivePaymentMethod) {
      nextErrors.payment_method = "Select a payment method";
    }
    if (!effectivePaymentStatus) {
      nextErrors.payment_status = "Select a payment status";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      await updateOrderMutation.mutateAsync({
        id: details.id,
        quantity: Number(form.quantity),
        unit_price: Number(form.unit_price),
        discount: Number(form.discount || 0),
        total_price: Number(effectiveTotalPrice),
        delivery_address: form.delivery_address.trim(),
        payment_method: effectivePaymentMethod,
        payment_status: effectivePaymentStatus,
        remarks: form.remarks.trim(),
      });

      setIsSuccess(true);
      timeoutRef.current = setTimeout(() => {
        router.push(`/orders/${details.id}`);
      }, 800);
    } catch (err: unknown) {
      const errorObj = err as {
        response?: {
          data?: { message?: string; errors?: Record<string, string[]> };
        };
        message?: string;
      };

      const apiErrors = errorObj.response?.data?.errors;
      if (apiErrors) {
        const mappedErrors: Record<string, string> = {};
        Object.entries(apiErrors).forEach(([key, msgs]) => {
          if (msgs && msgs.length > 0) mappedErrors[key] = msgs[0];
        });
        setErrors(mappedErrors);
      } else {
        setErrors({
          form:
            errorObj.response?.data?.message ||
            errorObj.message ||
            "Failed to update order. Please try again.",
        });
      }
    }
  };

  const productLabel = order.product?.name || "-";
  const customerLabel = order.customer?.name || order.lead?.customer_name || "";

  return (
    <div className="min-h-full bg-[#f8fafc] pb-24 lg:pb-12">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-[64px] max-w-[960px] items-center justify-between px-4 sm:px-6 lg:h-[72px]">
          <div className="flex items-center gap-3">
            <Link
              href={`/orders/${details.id}`}
              className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
              aria-label="Back to order details"
            >
              <ArrowLeft size={19} />
            </Link>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold tracking-[-0.2px] text-slate-900 sm:text-lg">
                  Edit Order
                </h1>
                {details.reference_number && (
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-medium text-slate-600">
                    {details.reference_number}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-400">
                Update pricing, quantity, payment, and delivery details
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[960px] px-4 pt-6 sm:px-6">
        {isSuccess && (
          <div className="mb-5 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-800">
            <CheckCircle2 size={20} className="shrink-0 text-emerald-600" />
            <div>
              <p className="text-sm font-semibold">
                Order Updated Successfully!
              </p>
              <p className="text-xs text-emerald-700">
                Redirecting to order details...
              </p>
            </div>
          </div>
        )}

        {errors.form && (
          <div className="mb-5 flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-800">
            <AlertCircle size={20} className="shrink-0 text-red-600" />
            <p className="text-xs font-medium">{errors.form}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* PRICING */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#e7f3e9] text-[#176b32]">
                  <Package size={16} />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">
                    Quantity & Pricing
                  </h2>
                  <p className="text-[11px] text-slate-400">
                    Product: {productLabel}
                    {customerLabel ? ` • ${customerLabel}` : ""}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Quantity <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  name="quantity"
                  min={1}
                  step={1}
                  value={form.quantity}
                  onChange={handleChange}
                  disabled={isSaving}
                  className={`h-11 w-full rounded-xl border bg-white px-3.5 text-xs text-slate-900 outline-none transition focus:ring-2 ${
                    errors.quantity
                      ? "border-red-300 focus:border-red-500 focus:ring-red-100"
                      : "border-slate-200 focus:border-[#176b32] focus:ring-green-100"
                  }`}
                />
                {errors.quantity && (
                  <p className="mt-1 text-[11px] text-red-600">
                    {errors.quantity}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Unit Price (₹) <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <IndianRupee
                    size={14}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="number"
                    name="unit_price"
                    min={0}
                    step="0.01"
                    value={form.unit_price}
                    onChange={handleChange}
                    disabled={isSaving}
                    className={`h-11 w-full rounded-xl border bg-white pl-9 pr-3.5 text-xs text-slate-900 outline-none transition focus:ring-2 ${
                      errors.unit_price
                        ? "border-red-300 focus:border-red-500 focus:ring-red-100"
                        : "border-slate-200 focus:border-[#176b32] focus:ring-green-100"
                    }`}
                  />
                </div>
                {errors.unit_price && (
                  <p className="mt-1 text-[11px] text-red-600">
                    {errors.unit_price}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Discount (₹)
                </label>
                <div className="relative">
                  <IndianRupee
                    size={14}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="number"
                    name="discount"
                    min={0}
                    step="0.01"
                    value={form.discount}
                    onChange={handleChange}
                    disabled={isSaving}
                    className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3.5 text-xs text-slate-900 outline-none transition focus:border-[#176b32] focus:ring-2 focus:ring-green-100"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Total Price (₹) <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <IndianRupee
                    size={14}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#176b32]"
                  />
                  <input
                    type="number"
                    name="total_price"
                    min={0}
                    step="0.01"
                    value={effectiveTotalPrice}
                    onChange={handleChange}
                    disabled={isSaving}
                    className={`h-11 w-full rounded-xl border bg-emerald-50/40 pl-9 pr-3.5 text-xs font-bold text-[#176b32] outline-none transition focus:ring-2 ${
                      errors.total_price
                        ? "border-red-300 focus:border-red-500 focus:ring-red-100"
                        : "border-emerald-200 focus:border-[#176b32] focus:ring-green-100"
                    }`}
                  />
                </div>
                {errors.total_price && (
                  <p className="mt-1 text-[11px] text-red-600">
                    {errors.total_price}
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* PAYMENT & DELIVERY */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <CreditCard size={16} />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Payment & Delivery
                </h2>
                <p className="text-[11px] text-slate-400">
                  Payment method, status, delivery address, and remarks
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Payment Method <span className="text-red-500">*</span>
                </label>
                <select
                  name="payment_method"
                  value={effectivePaymentMethod}
                  onChange={handleChange}
                  disabled={isLoadingFilters || isSaving}
                  className={`h-11 w-full rounded-xl border bg-white px-3.5 text-xs text-slate-900 outline-none transition focus:ring-2 ${
                    errors.payment_method
                      ? "border-red-300 focus:border-red-500 focus:ring-red-100"
                      : "border-slate-200 focus:border-[#176b32] focus:ring-green-100"
                  }`}
                >
                  <option value="">Select payment method</option>
                  {filters.payment_methods.map((pm) => (
                    <option key={pm.id} value={pm.value}>
                      {pm.name}
                    </option>
                  ))}
                </select>
                {errors.payment_method && (
                  <p className="mt-1 text-[11px] text-red-600">
                    {errors.payment_method}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Payment Status <span className="text-red-500">*</span>
                </label>
                <select
                  name="payment_status"
                  value={effectivePaymentStatus}
                  onChange={handleChange}
                  disabled={isLoadingFilters || isSaving}
                  className={`h-11 w-full rounded-xl border bg-white px-3.5 text-xs text-slate-900 outline-none transition focus:ring-2 ${
                    errors.payment_status
                      ? "border-red-300 focus:border-red-500 focus:ring-red-100"
                      : "border-slate-200 focus:border-[#176b32] focus:ring-green-100"
                  }`}
                >
                  <option value="">Select payment status</option>
                  {filters.payment_statuses.map((ps) => (
                    <option key={ps.id} value={ps.value}>
                      {ps.name}
                    </option>
                  ))}
                </select>
                {errors.payment_status && (
                  <p className="mt-1 text-[11px] text-red-600">
                    {errors.payment_status}
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                  <MapPin size={13} className="text-slate-400" />
                  Delivery Address <span className="text-red-500">*</span>
                </label>
                <textarea
                  name="delivery_address"
                  rows={3}
                  value={form.delivery_address}
                  onChange={handleChange}
                  disabled={isSaving}
                  placeholder="Enter delivery address..."
                  className={`w-full rounded-xl border bg-white p-3.5 text-xs text-slate-900 outline-none transition placeholder:text-slate-400 focus:ring-2 ${
                    errors.delivery_address
                      ? "border-red-300 focus:border-red-500 focus:ring-red-100"
                      : "border-slate-200 focus:border-[#176b32] focus:ring-green-100"
                  }`}
                />
                {errors.delivery_address && (
                  <p className="mt-1 text-[11px] text-red-600">
                    {errors.delivery_address}
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                  <MessageSquare size={13} className="text-slate-400" />
                  Remarks
                </label>
                <textarea
                  name="remarks"
                  rows={2}
                  value={form.remarks}
                  onChange={handleChange}
                  disabled={isSaving}
                  placeholder="Enter remarks..."
                  className="w-full rounded-xl border border-slate-200 bg-white p-3.5 text-xs text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#176b32] focus:ring-2 focus:ring-green-100"
                />
              </div>
            </div>
          </section>

          <div className="flex items-center justify-end gap-3 pt-1">
            <Link
              href={`/orders/${details.id}`}
              className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={isSaving || isSuccess}
              className="inline-flex items-center gap-2 rounded-xl bg-[#176b32] px-6 py-3 text-xs font-semibold text-white shadow-sm transition hover:bg-[#125727] active:scale-[0.99] disabled:opacity-50"
            >
              {isSaving ? (
                <>
                  <RefreshCw size={14} className="animate-spin" />
                  Updating...
                </>
              ) : (
                <>
                  <Save size={14} />
                  Update Order
                </>
              )}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
