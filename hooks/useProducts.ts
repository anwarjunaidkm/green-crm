"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getProductFilters,
  getProducts,
  getProductList,
  getProductById,
  viewProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} from "@/services/apiService";
import type {
  CreateProductPayload,
  ProductFiltersData,
  ProductListParams,
  ProductListResponse,
  UpdateProductPayload,
  ViewProductDetail,
} from "@/types/product";

// ============================================================
// QUERY KEYS
// ============================================================

export const productKeys = {
  all: ["products"] as const,
  filters: ["product-filters"] as const,
  lists: () => [...productKeys.all, "list"] as const,
  detail: (id: string | number) => [...productKeys.all, id.toString()] as const,
  view: (id: string | number) =>
    [...productKeys.all, "view", id.toString()] as const,
};

// ============================================================
// HOOKS
// ============================================================

// 1. Fetch product filter options (units, categories, status)
export function useProductFilters() {
  return useQuery<ProductFiltersData>({
    queryKey: productKeys.filters,
    queryFn: getProductFilters,
    staleTime: 5 * 60 * 1000,
  });
}

// 2. Fetch product list with search, pagination, and status filters
export function useProductList(params: ProductListParams = {}) {
  const page = params.page ?? 1;
  const per_page = params.per_page ?? 10;
  const search = params.search ?? "";
  const status = params.status ?? "";
  const filter = params.filter ?? "";

  return useQuery<ProductListResponse>({
    queryKey: [
      ...productKeys.lists(),
      { page, per_page, search, status, filter },
    ],
    queryFn: () => getProductList({ page, per_page, search, status, filter }),
    placeholderData: (previousData) => previousData,
    staleTime: 0,
    refetchOnMount: "always",
  });
}

// 2. Get all products
export function useProducts() {
  return useQuery({
    queryKey: productKeys.all,
    queryFn: getProducts,
  });
}

// 3. Get single product
export function useProduct(id: string | number) {
  return useQuery({
    queryKey: productKeys.detail(id),
    queryFn: () => getProductById(id),
    enabled: !!id,
  });
}

// 3.1 View product details via POST /view-product
export function useViewProduct(id: string | number) {
  return useQuery<ViewProductDetail>({
    queryKey: productKeys.view(id),
    queryFn: () => viewProduct(id),
    enabled: !!id,
  });
}

// 4. Create product
export function useCreateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateProductPayload) => createProduct(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: productKeys.all });
    },
  });
}

// 5. Update product
export function useUpdateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateProductPayload) => updateProduct(payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: productKeys.all });
      if (variables?.id) {
        queryClient.invalidateQueries({
          queryKey: productKeys.view(variables.id),
        });
      }
    },
  });
}

// 6. Delete product
export function useDeleteProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string | number) => deleteProduct(id),
    onSuccess: (_, deletedId) => {
      queryClient.invalidateQueries({ queryKey: productKeys.all });
      queryClient.removeQueries({ queryKey: productKeys.view(deletedId) });
    },
  });
}
