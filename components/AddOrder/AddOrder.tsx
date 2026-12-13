"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  IndianRupee,
  MapPin,
  MessageSquare,
  Package,
  Phone,
  RefreshCw,
  ShoppingCart,
  UserRound,
} from "lucide-react";

import { useViewLead } from "@/hooks/useLeads";
import { useCreateOrder, useOrderFilters } from "@/hooks/useOrders";
import type { OrderFiltersData } from "@/types/order";

interface OrderFormState {
  product_id: string;
  quantity: string;
  unit_price: string;
  discount: string;
  total_price: string;
  delivery_address: string;
  payment_method: string;
  payment_status: string;
  remarks: string;
}

const initialFormState: OrderFormState = {
  product_id: "",
  quantity: "1",
  unit_price: "",
  discount: "0",
  total_price: "",
  delivery_address: "",
  payment_method: "",
  payment_status: "",
  remarks: "",
};

export default function AddOrder() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const leadIdParam = searchParams.get("lead_id") || "";
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const [form, setForm] = useState<OrderFormState>(initialFormState);
  const [totalManuallyEdited, setTotalManuallyEdited] = useState(false);
  const [remarksTouched, setRemarksTouched] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSuccess, setIsSuccess] = useState(false);

  // 1. Fetch order filter options (products, order_statuses, payment_methods, payment_statuses)
  const { data: filtersData, isLoading: isLoadingFilters } = useOrderFilters();
  const filters: OrderFiltersData = filtersData || {
    products: [],
    order_statuses: [],
    payment_methods: [],
    payment_statuses: [],
  };

  // 2. Prefetch lead details when redirected from Lead View (?lead_id=...)
  const { data: leadResponse, isLoading: isLoadingLead } =
    useViewLead(leadIdParam);
  const leadBasic = leadResponse?.data?.basic_details;

  // 3. Create Order mutation
  const createOrderMutation = useCreateOrder();
  const isSaving = createOrderMutation.isPending;

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  // Derived defaults (avoids synchronous setState in effects)
  const defaultPaymentMethod = filters.payment_methods[0]?.value || "";
  const defaultPaymentStatus =
    filters.payment_statuses.find((p) => p.value === "unpaid")?.value ||
    filters.payment_statuses[0]?.value ||
    "";

  const effectivePaymentMethod = form.payment_method || defaultPaymentMethod;
  const effectivePaymentStatus = form.payment_status || defaultPaymentStatus;
  const effectiveRemarks = remarksTouched
    ? form.remarks
    : leadBasic?.remarks || "";

  const qtyNum = Math.max(0, Number(form.quantity) || 0);
  const unitPriceNum = Math.max(0, Number(form.unit_price) || 0);
  const discountNum = Math.max(0, Number(form.discount) || 0);
  const computedTotal = Math.max(0, qtyNum * unitPriceNum - discountNum);
  const effectiveTotalPrice = totalManuallyEdited
    ? form.total_price
    : form.unit_price
      ? computedTotal.toFixed(2)
      : "";

  /* -------------------------------------------------------
     HANDLERS
  ------------------------------------------------------- */
  const handleProductChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const productId = e.target.value;
    const selectedProduct = filters.products.find(
      (p) => String(p.id) === String(productId),
    );

    setTotalManuallyEdited(false);
    setForm((prev) => ({
      ...prev,
      product_id: productId,
      unit_price: selectedProduct ? String(selectedProduct.selling_price) : "",
    }));

    if (errors.product_id || errors.unit_price || errors.form) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.product_id;
        delete next.unit_price;
        delete next.form;
        return next;
      });
    }
  };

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
      setTotalManuallyEdited(false);
    }

    if (name === "remarks") {
      setRemarksTouched(true);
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

    if (!form.product_id) {
      nextErrors.product_id = "Please select a product";
    }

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
      await createOrderMutation.mutateAsync({
        lead_id: leadIdParam ? Number(leadIdParam) : null,
        customer_id: null,
        product_id: Number(form.product_id),
        quantity: Number(form.quantity),
        unit_price: Number(form.unit_price),
        discount: Number(form.discount || 0),
        total_price: Number(effectiveTotalPrice),
        delivery_address: form.delivery_address.trim(),
        payment_method: effectivePaymentMethod,
        payment_status: effectivePaymentStatus,
        remarks: effectiveRemarks.trim(),
      });

      setIsSuccess(true);
      timeoutRef.current = setTimeout(() => {
        router.push("/orders");
      }, 1000);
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
            "Failed to create order. Please try again.",
        });
      }
    }
  };

  const backHref = leadIdParam ? `/lead-view/${leadIdParam}` : "/orders";

  return (
    <div className="min-h-full bg-[#f8fafc] pb-24 lg:pb-12">
      {/* HEADER */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-[64px] max-w-[960px] items-center justify-between px-4 sm:px-6 lg:h-[72px]">
          <div className="flex items-center gap-3">
            <Link
              href={backHref}
              className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
              aria-label="Go back"
            >
              <ArrowLeft size={19} />
            </Link>

            <div>
              <h1 className="text-base font-bold tracking-[-0.2px] text-slate-900 sm:text-lg">
                Create Order
              </h1>
              <p className="text-[11px] text-slate-400">
                Create a new customer order from confirmed lead or direct sale
              </p>
            </div>
          </div>

          <Link
            href="/orders"
            className="hidden items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 sm:inline-flex"
          >
            <ShoppingCart size={14} />
            Order List
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-[960px] px-4 pt-6 sm:px-6">
        {/* PREFETCHED LEAD BANNER */}
        {leadIdParam && (
          <div className="mb-5 rounded-2xl border border-blue-200 bg-blue-50/70 p-4">
            {isLoadingLead ? (
              <div className="flex animate-pulse items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-blue-200" />
                <div className="space-y-2">
                  <div className="h-3.5 w-40 rounded bg-blue-200" />
                  <div className="h-3 w-28 rounded bg-blue-100" />
                </div>
              </div>
            ) : leadBasic ? (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                    <UserRound size={18} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-[#0b1d48]">
                        {leadBasic.customer_name || leadBasic.name}
                      </p>
                      <span className="rounded-md bg-white px-2 py-0.5 font-mono text-[10px] font-semibold text-blue-700">
                        {leadBasic.lead_code}
                      </span>
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-3 text-xs text-slate-600">
                      <span className="flex items-center gap-1">
                        <Phone size={12} className="text-blue-600" />
                        {leadBasic.phone}
                      </span>
                      {leadBasic.lead_status && (
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                          {leadBasic.lead_status}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <Link
                  href={`/lead-view/${leadIdParam}`}
                  className="text-xs font-semibold text-blue-700 hover:underline"
                >
                  View Lead
                </Link>
              </div>
            ) : (
              <p className="text-xs text-blue-700">
                Creating order for Lead #{leadIdParam}
              </p>
            )}
          </div>
        )}

        {/* SUCCESS ALERT */}
        {isSuccess && (
          <div className="mb-5 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-800">
            <CheckCircle2 size={20} className="shrink-0 text-emerald-600" />
            <div>
              <p className="text-sm font-semibold">Order Created Successfully!</p>
              <p className="text-xs text-emerald-700">
                Redirecting to order list...
              </p>
            </div>
          </div>
        )}

        {/* FORM ERROR ALERT */}
        {errors.form && (
          <div className="mb-5 flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-800">
            <AlertCircle size={20} className="shrink-0 text-red-600" />
            <p className="text-xs font-medium">{errors.form}</p>
          </div>
        )}

        {/* ORDER FORM */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* PRODUCT & PRICING */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#e7f3e9] text-[#176b32]">
                <Package size={16} />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Product & Pricing
                </h2>
                <p className="text-[11px] text-slate-400">
                  Select product and configure quantity, discount & total
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* PRODUCT */}
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Product <span className="text-red-500">*</span>
                </label>
                <select
                  name="product_id"
                  value={form.product_id}
                  onChange={handleProductChange}
                  disabled={isLoadingFilters || isSaving}
                  className={`h-11 w-full rounded-xl border bg-white px-3.5 text-xs text-slate-900 outline-none transition focus:ring-2 ${
                    errors.product_id
                      ? "border-red-300 focus:border-red-500 focus:ring-red-100"
                      : "border-slate-200 focus:border-[#176b32] focus:ring-green-100"
                  }`}
                >
                  <option value="">
                    {isLoadingFilters
                      ? "Loading products..."
                      : "Select a product"}
                  </option>
                  {filters.products.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name} ({product.item_code}) — ₹
                      {product.selling_price}
                    </option>
                  ))}
                </select>
                {errors.product_id && (
                  <p className="mt-1 text-[11px] text-red-600">
                    {errors.product_id}
                  </p>
                )}
              </div>

              {/* QUANTITY */}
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
                  placeholder="1"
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

              {/* UNIT PRICE */}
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
                    placeholder="0.00"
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

              {/* DISCOUNT */}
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
                    placeholder="0.00"
                    className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3.5 text-xs text-slate-900 outline-none transition focus:border-[#176b32] focus:ring-2 focus:ring-green-100"
                  />
                </div>
              </div>

              {/* TOTAL PRICE */}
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
                    placeholder="0.00"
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
                  Payment & Delivery Details
                </h2>
                <p className="text-[11px] text-slate-400">
                  Specify payment method, status, and shipping address
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* PAYMENT METHOD */}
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

              {/* PAYMENT STATUS */}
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

              {/* DELIVERY ADDRESS */}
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
                  placeholder="Enter full delivery address with landmark and PIN code..."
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

              {/* REMARKS */}
              <div className="sm:col-span-2">
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                  <MessageSquare size={13} className="text-slate-400" />
                  Remarks
                </label>
                <textarea
                  name="remarks"
                  rows={2}
                  value={effectiveRemarks}
                  onChange={handleChange}
                  disabled={isSaving}
                  placeholder="Any order notes or instructions..."
                  className="w-full rounded-xl border border-slate-200 bg-white p-3.5 text-xs text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#176b32] focus:ring-2 focus:ring-green-100"
                />
              </div>
            </div>
          </section>

          {/* SUBMIT ACTIONS */}
          <div className="flex items-center justify-end gap-3 pt-1">
            <Link
              href={backHref}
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
                  Creating Order...
                </>
              ) : (
                <>
                  <ShoppingCart size={14} />
                  Create Order
                </>
              )}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
