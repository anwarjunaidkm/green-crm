// ============================================================
// CUSTOMER LIST API (LIST, PAGINATION)
// ============================================================

export interface CustomerListItem {
  id: number;
  customer_number: string;
  name: string;
  phone: string | null;
  email: string | null;
  delivery_address: string | null;
  created_at: string;
}

export interface CustomerPagination {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
  from: number | null;
  to: number | null;
  has_more_pages: boolean;
}

export interface CustomerListResponse {
  status: boolean;
  message: string;
  data: CustomerListItem[];
  pagination: CustomerPagination;
}

export interface CustomerListParams {
  page?: number;
  per_page?: number;
  search?: string;
  created_by?: number | string;
}

// ============================================================
// VIEW CUSTOMER API RESPONSE
// ============================================================

export interface ViewCustomerDetails {
  id: number;
  customer_number: string;
  name: string;
  phone: string | null;
  email: string | null;
  delivery_address: string | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface ViewCustomerLeadDetails {
  id: number;
  lead_code: string;
  converted_at: string | null;
}

export interface ViewCustomerOrderItem {
  id: number;
  reference_number: string;
  product: string;
  item_code: string | null;
  quantity: number;
  unit_price: string;
  discount: string;
  total_price: string;
  delivery_address: string | null;
  payment_method: string | null;
  payment_status: string | null;
  order_status: string;
  remarks: string | null;
  created_at: string;
}

export interface ViewCustomerData {
  customer_details: ViewCustomerDetails;
  lead_details: ViewCustomerLeadDetails | null;
  orders: ViewCustomerOrderItem[];
}

export interface ViewCustomerResponse {
  status: boolean;
  message: string;
  data: ViewCustomerData;
}

// ============================================================
// UPDATE CUSTOMER API PAYLOAD & RESPONSE
// ============================================================

export interface UpdateCustomerPayload {
  id: number | string;
  name: string;
  phone: string;
  email?: string | null;
  delivery_address: string;
}

export interface UpdateCustomerResponse {
  status: boolean;
  success?: boolean;
  message: string;
  data?: unknown;
  errors?: Record<string, string[]>;
}
