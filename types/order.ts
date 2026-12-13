// ============================================================
// ORDER FILTERS (DROPDOWN OPTIONS)
// ============================================================

export interface OrderFilterProductOption {
  id: number;
  name: string;
  item_code: string;
  selling_price: string | number;
}

export interface OrderFilterStatusOption {
  id: number;
  name: string;
  slug: string;
  description?: string;
  color?: string;
}

export interface OrderFilterOption {
  id: number;
  name: string;
  value: string;
}

export interface OrderFiltersData {
  products: OrderFilterProductOption[];
  order_statuses: OrderFilterStatusOption[];
  payment_methods: OrderFilterOption[];
  payment_statuses: OrderFilterOption[];
}

export interface OrderFiltersResponse {
  status: boolean;
  message: string;
  data: OrderFiltersData;
}

// ============================================================
// CREATE ORDER PAYLOAD & RESPONSE
// ============================================================

export interface CreateOrderPayload {
  lead_id?: number | string | null;
  customer_id?: number | string | null;
  product_id: number | string;
  quantity: number;
  unit_price: number;
  discount?: number;
  total_price: number;
  delivery_address: string;
  payment_method: string;
  payment_status: string;
  remarks?: string;
}

export interface CreateOrderResponse {
  status: boolean;
  success?: boolean;
  message: string;
  data?: unknown;
  errors?: Record<string, string[]>;
}

// ============================================================
// ORDER LIST API (LIST, PAGINATION)
// ============================================================

export interface OrderListItem {
  id: number;
  reference_number: string;
  product: string;
  customer_name: string;
  quantity: number;
  unit_price: string;
  discount: string;
  total_price: string;
  order_status: string;
  created_at: string;
}

export interface OrderPagination {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
  from: number | null;
  to: number | null;
  has_more_pages: boolean;
}

export interface OrderListResponse {
  status: boolean;
  message: string;
  data: OrderListItem[];
  pagination: OrderPagination;
}

export interface OrderListParams {
  page?: number;
  per_page?: number;
  search?: string;
  order_status_id?: number | string;
  product_id?: number | string;
  payment_method?: string;
  payment_status?: string;
}
