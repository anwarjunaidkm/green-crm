"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  IndianRupee,
  Package,
  RefreshCw,
  Save,
  Sparkles,
  Tag,
} from "lucide-react";

import {
  useProductFilters,
  useUpdateProduct,
  useViewProduct,
} from "@/hooks/useProducts";
import type { ProductFiltersData, ViewProductDetail } from "@/types/product";

interface EditProductProps {
  productId: string;
}

interface ProductFormData {
  name: string;
  item_code: string;
  category_id: string;
  unit_id: string;
  selling_price: string;
  mrp: string;
  initial_stock: string;
  description: string;
  status: string;
}

export default function EditProduct({ productId }: EditProductProps) {
  const {
    data: product,
    isLoading: isLoadingProduct,
    isError,
    error,
    refetch,
  } = useViewProduct(productId);

  const { data: filtersData, isLoading: isLoadingFilters } =
    useProductFilters();
  const filters: ProductFiltersData = filtersData || {
    product_units: [],
    product_categories: [],
    product_status: [],
  };

  if (isLoadingProduct) {
    return (
      <div className="min-h-full bg-[#f8fafc] pb-24 lg:pb-12">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex h-[64px] max-w-[960px] items-center px-4 sm:px-6 lg:h-[72px]">
            <Link
              href="/products"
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

  if (isError || !product) {
    return (
      <div className="min-h-full bg-[#f8fafc] p-6">
        <div className="mx-auto max-w-lg rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
          <AlertCircle size={28} className="mx-auto text-red-500" />
          <h2 className="mt-3 text-sm font-semibold text-red-900">
            Failed to load product details
          </h2>
          <p className="mt-1 text-xs text-red-600">
            {error instanceof Error
              ? error.message
              : "Could not retrieve product information."}
          </p>
          <div className="mt-4 flex items-center justify-center gap-2">
            <Link
              href="/products"
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Back to Products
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
    <EditProductForm
      key={String(product.id)}
      product={product}
      filters={filters}
      isLoadingFilters={isLoadingFilters}
    />
  );
}

function EditProductForm({
  product,
  filters,
  isLoadingFilters,
}: {
  product: ViewProductDetail;
  filters: ProductFiltersData;
  isLoadingFilters: boolean;
}) {
  const router = useRouter();
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const [formData, setFormData] = useState<ProductFormData>({
    name: product.name || "",
    item_code: product.item_code || product.sku || "",
    category_id:
      product.category_id !== undefined && product.category_id !== null
        ? String(product.category_id)
        : "",
    unit_id:
      product.unit_id !== undefined && product.unit_id !== null
        ? String(product.unit_id)
        : "",
    selling_price:
      product.selling_price !== undefined && product.selling_price !== null
        ? String(product.selling_price)
        : product.price !== undefined && product.price !== null
          ? String(product.price)
          : "",
    mrp:
      product.mrp !== undefined && product.mrp !== null
        ? String(product.mrp)
        : "",
    initial_stock:
      product.initial_stock !== undefined && product.initial_stock !== null
        ? String(product.initial_stock)
        : product.stock !== undefined && product.stock !== null
          ? String(product.stock)
          : "0",
    description: product.description || "",
    status:
      product.status !== undefined && product.status !== null
        ? String(product.status)
        : "1",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSuccess, setIsSuccess] = useState(false);

  const updateProductMutation = useUpdateProduct();
  const isSubmitting = updateProductMutation.isPending;

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (errors[name] || errors.form) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        delete next.form;
        return next;
      });
    }
  };

  const generateSKU = () => {
    const prefix = formData.name
      ? formData.name
          .split(" ")
          .map((w) => w.charAt(0).toUpperCase())
          .slice(0, 3)
          .join("")
      : "GV";
    const random = Math.floor(1000 + Math.random() * 9000);
    setFormData((prev) => ({
      ...prev,
      item_code: `${prefix || "GV"}-${random}`,
    }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next.item_code;
      return next;
    });
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!formData.name.trim()) {
      errs.name = "Product name is required";
    }
    if (!formData.item_code.trim()) {
      errs.item_code = "SKU / Item code is required";
    }
    if (!formData.selling_price || Number(formData.selling_price) <= 0) {
      errs.selling_price = "Enter a valid selling price";
    }
    if (formData.mrp && Number(formData.mrp) < Number(formData.selling_price)) {
      errs.mrp = "MRP cannot be less than selling price";
    }
    if (formData.initial_stock !== "" && Number(formData.initial_stock) < 0) {
      errs.initial_stock = "Stock quantity cannot be negative";
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setErrors({});

    try {
      await updateProductMutation.mutateAsync({
        id: product.id,
        name: formData.name.trim(),
        item_code: formData.item_code.trim().toUpperCase(),
        category_id: formData.category_id
          ? Number(formData.category_id)
          : null,
        unit_id: formData.unit_id ? Number(formData.unit_id) : null,
        selling_price: Number(formData.selling_price),
        mrp: formData.mrp ? Number(formData.mrp) : null,
        initial_stock:
          formData.initial_stock !== "" ? Number(formData.initial_stock) : 0,
        description: formData.description.trim(),
        status: Number(formData.status),
      });

      setIsSuccess(true);
      timeoutRef.current = setTimeout(() => {
        router.push("/products");
      }, 800);
    } catch (err: unknown) {
      const errorObj = err as {
        response?: {
          data?: {
            message?: string;
            errors?: Record<string, string[]>;
          };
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
            "Failed to update product. Please try again.",
        });
      }
    }
  };

  return (
    <div className="min-h-full bg-[#f8fafc] pb-24 lg:pb-12">
      {/* HEADER */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-[64px] max-w-[960px] items-center justify-between px-4 sm:px-6 lg:h-[72px]">
          <div className="flex items-center gap-3">
            <Link
              href="/products"
              className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
              aria-label="Back to products"
            >
              <ArrowLeft size={19} />
            </Link>

            <div>
              <h1 className="text-base font-bold tracking-[-0.2px] text-slate-900 sm:text-lg">
                Edit Product
              </h1>
              <p className="text-[11px] text-slate-400">
                Update product details, SKU, pricing, and inventory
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
                Product Updated Successfully!
              </p>
              <p className="text-xs text-emerald-700">
                Redirecting to product catalog...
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
          {/* BASIC INFO */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#e7f3e9] text-[#176b32]">
                <Package size={16} />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Product Information
                </h2>
                <p className="text-[11px] text-slate-400">
                  Name, SKU code, category, and unit of measurement
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* NAME */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Product Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  disabled={isSubmitting}
                  placeholder="e.g., Greenvedha Hair Oil"
                  className={`h-11 w-full rounded-xl border bg-white px-3.5 text-xs text-slate-900 outline-none transition focus:ring-2 ${
                    errors.name
                      ? "border-red-300 focus:border-red-500 focus:ring-red-100"
                      : "border-slate-200 focus:border-[#176b32] focus:ring-green-100"
                  }`}
                />
                {errors.name && (
                  <p className="mt-1 text-[11px] text-red-600">{errors.name}</p>
                )}
              </div>

              {/* ITEM CODE / SKU */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700">
                    SKU / Item Code <span className="text-red-500">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={generateSKU}
                    disabled={isSubmitting}
                    className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#176b32] hover:underline"
                  >
                    <Sparkles size={11} />
                    Generate
                  </button>
                </div>
                <div className="relative">
                  <Tag
                    size={14}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="text"
                    name="item_code"
                    value={formData.item_code}
                    onChange={handleInputChange}
                    disabled={isSubmitting}
                    placeholder="e.g., GHO-4057"
                    className={`h-11 w-full rounded-xl border bg-white pl-9 pr-3.5 font-mono text-xs uppercase text-slate-900 outline-none transition focus:ring-2 ${
                      errors.item_code
                        ? "border-red-300 focus:border-red-500 focus:ring-red-100"
                        : "border-slate-200 focus:border-[#176b32] focus:ring-green-100"
                    }`}
                  />
                </div>
                {errors.item_code && (
                  <p className="mt-1 text-[11px] text-red-600">
                    {errors.item_code}
                  </p>
                )}
              </div>

              {/* CATEGORY */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Category
                </label>
                <select
                  name="category_id"
                  value={formData.category_id}
                  onChange={handleInputChange}
                  disabled={isLoadingFilters || isSubmitting}
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-xs text-slate-900 outline-none transition focus:border-[#176b32] focus:ring-2 focus:ring-green-100"
                >
                  <option value="">
                    {isLoadingFilters
                      ? "Loading categories..."
                      : "Select category (optional)"}
                  </option>
                  {filters.product_categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.category_name || cat.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* UNIT */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Unit
                </label>
                <select
                  name="unit_id"
                  value={formData.unit_id}
                  onChange={handleInputChange}
                  disabled={isLoadingFilters || isSubmitting}
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-xs text-slate-900 outline-none transition focus:border-[#176b32] focus:ring-2 focus:ring-green-100"
                >
                  <option value="">
                    {isLoadingFilters
                      ? "Loading units..."
                      : "Select unit (optional)"}
                  </option>
                  {filters.product_units.map((unit) => (
                    <option key={unit.id} value={unit.id}>
                      {unit.unit_name || unit.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          {/* PRICING & INVENTORY */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <IndianRupee size={16} />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Pricing & Inventory
                </h2>
                <p className="text-[11px] text-slate-400">
                  Selling price, MRP, stock count, and status
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* SELLING PRICE */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Selling Price (₹) <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <IndianRupee
                    size={14}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="number"
                    name="selling_price"
                    min={0}
                    step="0.01"
                    value={formData.selling_price}
                    onChange={handleInputChange}
                    disabled={isSubmitting}
                    placeholder="0.00"
                    className={`h-11 w-full rounded-xl border bg-white pl-9 pr-3.5 text-xs text-slate-900 outline-none transition focus:ring-2 ${
                      errors.selling_price
                        ? "border-red-300 focus:border-red-500 focus:ring-red-100"
                        : "border-slate-200 focus:border-[#176b32] focus:ring-green-100"
                    }`}
                  />
                </div>
                {errors.selling_price && (
                  <p className="mt-1 text-[11px] text-red-600">
                    {errors.selling_price}
                  </p>
                )}
              </div>

              {/* MRP */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  MRP (₹)
                </label>
                <div className="relative">
                  <IndianRupee
                    size={14}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="number"
                    name="mrp"
                    min={0}
                    step="0.01"
                    value={formData.mrp}
                    onChange={handleInputChange}
                    disabled={isSubmitting}
                    placeholder="0.00"
                    className={`h-11 w-full rounded-xl border bg-white pl-9 pr-3.5 text-xs text-slate-900 outline-none transition focus:ring-2 ${
                      errors.mrp
                        ? "border-red-300 focus:border-red-500 focus:ring-red-100"
                        : "border-slate-200 focus:border-[#176b32] focus:ring-green-100"
                    }`}
                  />
                </div>
                {errors.mrp && (
                  <p className="mt-1 text-[11px] text-red-600">{errors.mrp}</p>
                )}
              </div>

              {/* STOCK */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Stock Quantity
                </label>
                <input
                  type="number"
                  name="initial_stock"
                  min={0}
                  step={1}
                  value={formData.initial_stock}
                  onChange={handleInputChange}
                  disabled={isSubmitting}
                  placeholder="0"
                  className={`h-11 w-full rounded-xl border bg-white px-3.5 text-xs text-slate-900 outline-none transition focus:ring-2 ${
                    errors.initial_stock
                      ? "border-red-300 focus:border-red-500 focus:ring-red-100"
                      : "border-slate-200 focus:border-[#176b32] focus:ring-green-100"
                  }`}
                />
                {errors.initial_stock && (
                  <p className="mt-1 text-[11px] text-red-600">
                    {errors.initial_stock}
                  </p>
                )}
              </div>

              {/* STATUS */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Status
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                  disabled={isLoadingFilters || isSubmitting}
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-xs text-slate-900 outline-none transition focus:border-[#176b32] focus:ring-2 focus:ring-green-100"
                >
                  {filters.product_status.length > 0 ? (
                    filters.product_status.map((st) => (
                      <option key={st.id} value={st.value ?? st.id}>
                        {st.name}
                      </option>
                    ))
                  ) : (
                    <>
                      <option value="1">Active</option>
                      <option value="2">Draft</option>
                      <option value="3">Out of Stock</option>
                    </>
                  )}
                </select>
              </div>

              {/* DESCRIPTION */}
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Description
                </label>
                <textarea
                  name="description"
                  rows={3}
                  value={formData.description}
                  onChange={handleInputChange}
                  disabled={isSubmitting}
                  placeholder="Enter product description..."
                  className="w-full rounded-xl border border-slate-200 bg-white p-3.5 text-xs text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#176b32] focus:ring-2 focus:ring-green-100"
                />
              </div>
            </div>
          </section>

          {/* SUBMIT ACTIONS */}
          <div className="flex items-center justify-end gap-3 pt-1">
            <Link
              href="/products"
              className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={isSubmitting || isSuccess}
              className="inline-flex items-center gap-2 rounded-xl bg-[#176b32] px-6 py-3 text-xs font-semibold text-white shadow-sm transition hover:bg-[#125727] active:scale-[0.99] disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <RefreshCw size={14} className="animate-spin" />
                  Updating...
                </>
              ) : (
                <>
                  <Save size={14} />
                  Update Product
                </>
              )}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
