"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  Save,
  UserRound,
} from "lucide-react";

import { useUpdateCustomer, useViewCustomer } from "@/hooks/useCustomers";
import type { ViewCustomerDetails } from "@/types/customer";

interface EditCustomerProps {
  customerId: string;
}

interface EditCustomerFormState {
  name: string;
  phone: string;
  email: string;
  delivery_address: string;
}

export default function EditCustomer({ customerId }: EditCustomerProps) {
  const { data, isLoading, isError, error, refetch } =
    useViewCustomer(customerId);

  if (isLoading) {
    return (
      <div className="min-h-full bg-[#f8fafc] pb-24 lg:pb-12">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex h-[64px] max-w-[960px] items-center px-4 sm:px-6 lg:h-[72px]">
            <Link
              href={`/customers/${customerId}`}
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
              <div className="h-11 rounded-xl bg-slate-100 sm:col-span-2" />
              <div className="h-24 rounded-xl bg-slate-100 sm:col-span-2" />
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (isError || !data?.customer_details) {
    return (
      <div className="min-h-full bg-[#f8fafc] p-6">
        <div className="mx-auto max-w-lg rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
          <AlertCircle size={28} className="mx-auto text-red-500" />
          <h2 className="mt-3 text-sm font-semibold text-red-900">
            Failed to load customer details
          </h2>
          <p className="mt-1 text-xs text-red-600">
            {error instanceof Error
              ? error.message
              : "Could not retrieve customer information."}
          </p>
          <div className="mt-4 flex items-center justify-center gap-2">
            <Link
              href="/customers"
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Back to Customers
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
    <EditCustomerForm
      key={String(data.customer_details.id)}
      customer={data.customer_details}
    />
  );
}

function EditCustomerForm({ customer }: { customer: ViewCustomerDetails }) {
  const router = useRouter();
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const [form, setForm] = useState<EditCustomerFormState>({
    name: customer.name || "",
    phone: customer.phone || "",
    email: customer.email || "",
    delivery_address: customer.delivery_address || "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSuccess, setIsSuccess] = useState(false);

  const updateCustomerMutation = useUpdateCustomer();
  const isSaving = updateCustomerMutation.isPending;

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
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

    if (!form.name.trim()) {
      nextErrors.name = "Customer name is required";
    }
    if (!form.phone.trim()) {
      nextErrors.phone = "Phone number is required";
    }
    if (
      form.email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
    ) {
      nextErrors.email = "Enter a valid email address";
    }
    if (!form.delivery_address.trim()) {
      nextErrors.delivery_address = "Delivery address is required";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      await updateCustomerMutation.mutateAsync({
        id: customer.id,
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim() || null,
        delivery_address: form.delivery_address.trim(),
      });

      setIsSuccess(true);
      timeoutRef.current = setTimeout(() => {
        router.push(`/customers/${customer.id}`);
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
            "Failed to update customer. Please try again.",
        });
      }
    }
  };

  return (
    <div className="min-h-full bg-[#f8fafc] pb-24 lg:pb-12">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-[64px] max-w-[960px] items-center justify-between px-4 sm:px-6 lg:h-[72px]">
          <div className="flex items-center gap-3">
            <Link
              href={`/customers/${customer.id}`}
              className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
              aria-label="Back to customer details"
            >
              <ArrowLeft size={19} />
            </Link>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold tracking-[-0.2px] text-slate-900 sm:text-lg">
                  Edit Customer
                </h1>
                {customer.customer_number && (
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-medium text-slate-600">
                    {customer.customer_number}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-400">
                Update customer name, phone, email, and delivery address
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
                Customer Updated Successfully!
              </p>
              <p className="text-xs text-emerald-700">
                Redirecting to customer details...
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
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#e7f3e9] text-[#176b32]">
                <UserRound size={16} />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Customer Information
                </h2>
                <p className="text-[11px] text-slate-400">
                  Contact details and default delivery address
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* NAME */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Customer Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  disabled={isSaving}
                  placeholder="Enter customer name"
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

              {/* PHONE */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Phone Number <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Phone
                    size={14}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    disabled={isSaving}
                    placeholder="Enter phone number"
                    className={`h-11 w-full rounded-xl border bg-white pl-9 pr-3.5 text-xs text-slate-900 outline-none transition focus:ring-2 ${
                      errors.phone
                        ? "border-red-300 focus:border-red-500 focus:ring-red-100"
                        : "border-slate-200 focus:border-[#176b32] focus:ring-green-100"
                    }`}
                  />
                </div>
                {errors.phone && (
                  <p className="mt-1 text-[11px] text-red-600">
                    {errors.phone}
                  </p>
                )}
              </div>

              {/* EMAIL */}
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Email Address
                </label>
                <div className="relative">
                  <Mail
                    size={14}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    disabled={isSaving}
                    placeholder="customer@example.com"
                    className={`h-11 w-full rounded-xl border bg-white pl-9 pr-3.5 text-xs text-slate-900 outline-none transition focus:ring-2 ${
                      errors.email
                        ? "border-red-300 focus:border-red-500 focus:ring-red-100"
                        : "border-slate-200 focus:border-[#176b32] focus:ring-green-100"
                    }`}
                  />
                </div>
                {errors.email && (
                  <p className="mt-1 text-[11px] text-red-600">
                    {errors.email}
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
            </div>
          </section>

          <div className="flex items-center justify-end gap-3 pt-1">
            <Link
              href={`/customers/${customer.id}`}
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
                  Update Customer
                </>
              )}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
