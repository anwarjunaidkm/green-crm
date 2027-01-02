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
  RotateCcw,
  ShoppingCart,
  UserRound,
} from "lucide-react";

import { useViewLead } from "@/hooks/useLeads";
import {
  useCreateOrder,
  useOrderFilters,
  useViewOrder,
} from "@/hooks/useOrders";
import type { OrderFiltersData, ViewOrderData } from "@/types/order";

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

export default function AddOrder() {
  const searchParams = useSearchParams();
  const leadIdParam = searchParams.get("lead_id") || "";
  const previousOrderIdParam = searchParams.get("previous_order_id") || "";

  const { data: filtersData, isLoading: isLoadingFilters } = useOrderFilters();
  const filters: OrderFiltersData = filtersData || {
    products: [],
    order_statuses: [],
    payment_methods: [],
    payment_statuses: [],
  };

  const { data: prevOrder, isLoading: isLoadingPrevOrder } =
    useViewOrder(previousOrderIdParam);

  if (previousOrderIdParam && isLoadingPrevOrder) {
    return (
      <div className="min-h-full bg-[#f8fafc] pb-24 lg:pb-12">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex h-[64px] max-w-[960px] items-center px-4 sm:px-6 lg:h-[72px]">
            <Link
              href={`/orders/${previousOrderIdParam}`}
              className="mr-3 flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100"
            >
              <ArrowLeft size={19} />
            </Link>
            <div className="h-5 w-40 animate-pulse rounded bg-slate-200" />
          </div>
        </header>
        <main className="mx-auto max-w-[960px] px-4 pt-6 sm:px-6">
          <div className="animate-pulse space-y-5 rounded-2xl border border-slate-200 bg-white p-6">
            <div className="h-5 w-44 rounded bg-slate-200" />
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

  return (
    <AddOrderForm
      key={
        prevOrder
          ? `reorder-${prevOrder.order_details.id}`
          : leadIdParam
            ? `lead-${leadIdParam}`
            : "new"
      }
      leadIdParam={leadIdParam}
      previousOrderIdParam={previousOrderIdParam}
      prevOrder={prevOrder}
      filters={filters}
      isLoadingFilters={isLoadingFilters}
    />
  );
}

function AddOrderForm({
  leadIdParam,
  previousOrderIdParam,
  prevOrder,
  filters,
  isLoadingFilters,
}: {
  leadIdParam: string;
  previousOrderIdParam: string;
  prevOrder?: ViewOrderData;
  filters: OrderFiltersData;
  isLoadingFilters: boolean;
}) {
  const router = useRouter();
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const prevDetails = prevOrder?.order_details;
  const [form, setForm] = useState<OrderFormState>({
    product_id: prevOrder?.product?.id ? String(prevOrder.product.id) : "",
    quantity: prevDetails ? String(prevDetails.quantity ?? 1) : "1",
    unit_price: prevDetails?.unit_price ?? "",
    discount: prevDetails?.discount ?? "0",
    total_price: prevDetails?.total_price ?? "",
    delivery_address:
      prevDetails?.delivery_address ||
      prevOrder?.customer?.delivery_address ||
      "",
    payment_method: prevDetails?.payment_method || "",
    payment_status: prevDetails?.payment_status || "",
    remarks: prevDetails?.remarks || "",
  });

  const [productTouched, setProductTouched] = useState(
    Boolean(prevOrder?.product?.id),
  );
  const [unitPriceTouched, setUnitPriceTouched] = useState(
    Boolean(prevDetails?.unit_price),
  );
  const [pricingTouched, setPricingTouched] = useState(false);
  const [totalManuallyEdited, setTotalManuallyEdited] = useState(false);
  const [remarksTouched, setRemarksTouched] = useState(
    Boolean(prevDetails?.remarks),
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSuccess, setIsSuccess] = useState(false);

  // Prefetch lead details when redirected from Lead View (?lead_id=...)
  const { data: leadResponse, isLoading: isLoadingLead } =
    useViewLead(leadIdParam);
  const leadBasic = leadResponse?.data?.basic_details;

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

  const rawLeadProduct =
    leadBasic?.product ?? leadResponse?.data?.product ?? null;
  const leadProductObj =
    rawLeadProduct && typeof rawLeadProduct === "object"
      ? rawLeadProduct
      : null;
  const leadProductName =
    typeof rawLeadProduct === "string"
      ? rawLeadProduct.trim()
      : leadBasic?.product_name?.trim() || "";

  const leadProductIdRaw = leadBasic?.product_id
    ? String(leadBasic.product_id)
    : leadProductObj?.id
      ? String(leadProductObj.id)
      : "";

  const matchedLeadProduct = filters.products.find((p) => {
    if (leadProductIdRaw && String(p.id) === leadProductIdRaw) return true;
    if (
      leadProductObj?.item_code &&
      p.item_code.toLowerCase() === leadProductObj.item_code.toLowerCase()
    ) {
      return true;
    }
    if (
      leadProductName &&
      p.name.trim().toLowerCase() === leadProductName.toLowerCase()
    ) {
      return true;
    }
    return false;
  });

  const leadProductId = matchedLeadProduct
    ? String(matchedLeadProduct.id)
    : leadProductIdRaw;

  const leadProductUnitPrice =
    matchedLeadProduct?.selling_price !== undefined &&
    matchedLeadProduct?.selling_price !== null &&
    matchedLeadProduct?.selling_price !== ""
      ? String(matchedLeadProduct.selling_price)
      : leadProductObj?.selling_price !== undefined &&
          leadProductObj?.selling_price !== null &&
          leadProductObj?.selling_price !== ""
        ? String(leadProductObj.selling_price)
        : "";

  const effectiveProductId = productTouched
    ? form.product_id
    : form.product_id || leadProductId;
  const effectiveUnitPrice = unitPriceTouched
    ? form.unit_price
    : form.unit_price || leadProductUnitPrice;

  const effectivePaymentMethod = form.payment_method || defaultPaymentMethod;
  const effectivePaymentStatus = form.payment_status || defaultPaymentStatus;
  const effectiveRemarks = remarksTouched
    ? form.remarks
    : leadBasic?.remarks || "";

  const qtyNum = Math.max(0, Number(form.quantity) || 0);
  const unitPriceNum = Math.max(0, Number(effectiveUnitPrice) || 0);
  const discountNum = Math.max(0, Number(form.discount) || 0);
  const computedTotal = Math.max(0, qtyNum * unitPriceNum - discountNum);
  const effectiveTotalPrice = totalManuallyEdited
    ? form.total_price
    : !pricingTouched && prevDetails?.total_price
      ? prevDetails.total_price
      : effectiveUnitPrice
        ? computedTotal.toFixed(2)
        : "";

  const handleProductChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const productId = e.target.value;
    const selectedProduct = filters.products.find(
      (p) => String(p.id) === String(productId),
    );

    setProductTouched(true);
    setUnitPriceTouched(true);
    setPricingTouched(true);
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
    } else if (name === "unit_price") {
      setUnitPriceTouched(true);
      setPricingTouched(true);
      setTotalManuallyEdited(false);
    } else if (name === "quantity" || name === "discount") {
      setPricingTouched(true);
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

    if (!effectiveProductId) {
      nextErrors.product_id = "Please select a product";
    }

    if (!form.quantity || Number(form.quantity) < 1) {
      nextErrors.quantity = "Quantity must be at least 1";
    }

    if (effectiveUnitPrice === "" || Number(effectiveUnitPrice) < 0) {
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
        lead_id:
          prevOrder?.lead?.id ?? (leadIdParam ? Number(leadIdParam) : null),
        customer_id: prevOrder?.customer?.id ?? null,
        previous_order_id: previousOrderIdParam
          ? Number(previousOrderIdParam)
          : null,
        product_id: Number(effectiveProductId),
        quantity: Number(form.quantity),
        unit_price: Number(effectiveUnitPrice),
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

  const backHref = previousOrderIdParam
    ? `/orders/${previousOrderIdParam}`
    : leadIdParam
      ? `/lead-view/${leadIdParam}`
      : "/orders";

  const isReorder = Boolean(previousOrderIdParam);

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
                {isReorder ? "Reorder" : "Create Order"}
              </h1>
              <p className="text-[11px] text-slate-400">
                {isReorder
                  ? "Create a repeat order based on the previous order"
                  : "Create a new customer order from confirmed lead or direct sale"}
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
        {/* REORDER BANNER */}
        {isReorder && prevDetails && (
          <div className="mb-5 rounded-2xl border border-blue-200 bg-blue-50/70 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                  <RotateCcw size={18} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-[#0b1d48]">
                      {prevOrder?.customer?.name ||
                        prevOrder?.lead?.customer_name ||
                        "Customer"}
                    </p>
                    <span className="rounded-md bg-white px-2 py-0.5 font-mono text-[10px] font-semibold text-blue-700">
                      Previous: {prevDetails.reference_number}
                    </span>
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-3 text-xs text-slate-600">
                    {(prevOrder?.customer?.phone || prevOrder?.lead?.phone) && (
                      <span className="flex items-center gap-1">
                        <Phone size={12} className="text-blue-600" />
                        {prevOrder?.customer?.phone || prevOrder?.lead?.phone}
                      </span>
                    )}
                    {prevOrder?.customer?.customer_number && (
                      <span className="font-mono text-[10px] text-slate-500">
                        {prevOrder.customer.customer_number}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <Link
                href={`/orders/${previousOrderIdParam}`}
                className="text-xs font-semibold text-blue-700 hover:underline"
              >
                View Previous Order
              </Link>
            </div>
          </div>
        )}

        {/* PREFETCHED LEAD BANNER */}
        {!isReorder && leadIdParam && (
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
                  value={effectiveProductId}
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
                    value={effectiveUnitPrice}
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
                  {isReorder ? "Place Reorder" : "Create Order"}
                </>
              )}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
