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
  previous_order_id?: number | string | null;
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
  follow_up_date?: string;
}

// ============================================================
// VIEW ORDER API RESPONSE
// ============================================================

export interface ViewOrderStatus {
  id: number;
  name: string;
  slug: string;
}

export interface ViewOrderDetails {
  id: number;
  reference_number: string;
  quantity: number;
  unit_price: string;
  discount: string;
  total_price: string;
  delivery_address: string | null;
  payment_method: string | null;
  payment_status: string | null;
  order_status: ViewOrderStatus | null;
  remarks: string | null;
  created_by: string | null;
  updated_by: string | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface ViewOrderCustomer {
  id: number;
  customer_number: string;
  name: string;
  phone: string | null;
  email: string | null;
  delivery_address: string | null;
}

export interface ViewOrderProduct {
  id: number;
  name: string;
  item_code: string;
  selling_price: string;
}

export interface ViewOrderLead {
  id: number;
  lead_code: string;
  customer_name: string;
  phone: string | null;
}

export interface OrderProgressStep {
  status_id: number;
  name: string;
  slug: string;
  description?: string | null;
  is_current: boolean;
  is_completed: boolean;
  remarks?: string | null;
  changed_by?: string | null;
  completed_at?: string | null;
  completed_at_formatted?: string | null;
}

export interface OrderStatusHistoryItem {
  id: number;
  status: string;
  slug: string;
  remarks: string | null;
  changed_by: string | null;
  changed_at: string | null;
}

export interface OrderFollowUpItem {
  id: number;
  followup_type: string;
  interval_days: number;
  attempt_number: number;
  scheduled_date: string | null;
  scheduled_time: string | null;
  call_outcome: string | null;
  remarks: string | null;
  is_completed: boolean;
  completed_at: string | null;
  order_status: string | null;
  handled_by: string | null;
}

export interface ViewOrderData {
  order_details: ViewOrderDetails;
  customer: ViewOrderCustomer | null;
  product: ViewOrderProduct | null;
  lead: ViewOrderLead | null;
  follow_ups: OrderFollowUpItem[];
  status_history: OrderStatusHistoryItem[];
  order_progress: OrderProgressStep[];
}

export interface ViewOrderResponse {
  status: boolean;
  message: string;
  data: ViewOrderData;
}

// ============================================================
// UPDATE ORDER STATUS API PAYLOAD & RESPONSE
// ============================================================

export interface UpdateOrderStatusPayload {
  order_id: number | string;
  status_id: number | string;
  status_slug: string;
  call_outcome?: string | null;
  next_follow_up_date?: string | null;
  next_follow_up_time?: string | null;
  actual_delivery_date?: string | null;
  remarks?: string;
}

export interface UpdateOrderStatusResponse {
  status: boolean;
  success?: boolean;
  message: string;
  data?: unknown;
  errors?: Record<string, string[]>;
}

// ============================================================
// UPDATE ORDER API PAYLOAD & RESPONSE
// ============================================================

export interface UpdateOrderPayload {
  id: number | string;
  quantity: number;
  unit_price: number;
  discount?: number;
  total_price: number;
  delivery_address: string;
  payment_method: string;
  payment_status: string;
  remarks?: string;
}

export interface UpdateOrderResponse {
  status: boolean;
  success?: boolean;
  message: string;
  data?: unknown;
  errors?: Record<string, string[]>;
}

// ============================================================
// DELETE ORDER API RESPONSE
// ============================================================

export interface DeleteOrderResponse {
  status: boolean;
  message: string;
  data?: unknown;
}
