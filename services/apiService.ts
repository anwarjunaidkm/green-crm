import api from "@/lib/axios";
import type { LoginApiResponse, LogoutApiResponse, User } from "@/types/auth";
import type {
  CreateLeadPayload,
  CreateLeadResponse,
  DeleteLeadResponse,
  LeadFiltersData,
  LeadFiltersResponse,
  LeadListParams,
  LeadListResponse,
  UpdateLeadPayload,
  UpdateLeadResponse,
  UpdateLeadStatusPayload,
  UpdateLeadStatusResponse,
  ViewLeadResponse,
} from "@/types/lead";
import type {
  CreateProductPayload,
  CreateProductResponse,
  DeleteProductResponse,
  ProductFiltersData,
  ProductFiltersResponse,
  ProductListParams,
  ProductListResponse,
  UpdateProductPayload,
  UpdateProductResponse,
  ViewProductDetail,
  ViewProductResponse,
} from "@/types/product";
import type {
  CreateEmployeePayload,
  CreateEmployeeResponse,
  DeleteEmployeeResponse,
  EmployeeFiltersData,
  EmployeeFiltersResponse,
  EmployeeListParams,
  EmployeeListResponse,
  UpdateEmployeePayload,
  UpdateEmployeeResponse,
  ViewEmployeeDetail,
  ViewEmployeeResponse,
} from "@/types/staff";
import type {
  CreateOrderPayload,
  CreateOrderResponse,
  DeleteOrderResponse,
  OrderFiltersData,
  OrderFiltersResponse,
  OrderListParams,
  OrderListResponse,
  UpdateOrderPayload,
  UpdateOrderResponse,
  UpdateOrderStatusPayload,
  UpdateOrderStatusResponse,
  ViewOrderData,
  ViewOrderResponse,
} from "@/types/order";
import type {
  CustomerListParams,
  CustomerListResponse,
  UpdateCustomerPayload,
  UpdateCustomerResponse,
  ViewCustomerData,
  ViewCustomerResponse,
} from "@/types/customer";
import type {
  DashboardParams,
  DashboardResponse,
  StaffLeaderboardParams,
  StaffLeaderboardResponse,
} from "@/types/dashboard";
import type {
  EmployeePerformanceListParams,
  EmployeePerformanceListResponse,
  EmployeePerformanceViewParams,
  EmployeePerformanceViewResponse,
} from "@/types/report";

// ============================================================
// LEADS API
// ============================================================

/**
 * Fetch lead filter options (lead_statuses, lead_channels, products)
 * GET /lead-filters
 */
export const getLeadFilters = async (): Promise<LeadFiltersData> => {
  const response = await api.get<LeadFiltersResponse>("/lead-filters");
  if (response.data?.status && response.data?.data) {
    return response.data.data;
  }
  return {
    lead_statuses: [],
    lead_channels: [],
    products: [],
  };
};

export const getLeads = async () => {
  const response = await api.get("/leads");
  return response.data;
};

/**
 * Fetch lead list with pagination, search, status filter, and summary
 * GET /lead-list?search=&status_id=&lead_channel_id=&assigned_to=&follow_up_date=&page=1&per_page=10
 */
export const getLeadList = async (
  params?: LeadListParams,
): Promise<LeadListResponse> => {
  const queryParams = new URLSearchParams();

  if (params?.page) {
    queryParams.set("page", String(params.page));
  }
  if (params?.per_page) {
    queryParams.set("per_page", String(params.per_page));
  }
  if (params?.search !== undefined && params?.search !== null) {
    queryParams.set("search", params.search.trim());
  }
  if (
    params?.lead_status_id !== undefined &&
    params?.lead_status_id !== null &&
    params?.lead_status_id !== ""
  ) {
    queryParams.set("lead_status_id", String(params.lead_status_id));
  }
  if (
    params?.status_id !== undefined &&
    params?.status_id !== null &&
    params?.status_id !== ""
  ) {
    queryParams.set("status_id", String(params.status_id));
  }
  if (
    params?.assigned_to !== undefined &&
    params?.assigned_to !== null &&
    params?.assigned_to !== ""
  ) {
    queryParams.set("assigned_to", String(params.assigned_to));
  }
  if (
    params?.lead_channel_id !== undefined &&
    params?.lead_channel_id !== null &&
    params?.lead_channel_id !== ""
  ) {
    queryParams.set("lead_channel_id", String(params.lead_channel_id));
  }
  if (
    params?.product_id !== undefined &&
    params?.product_id !== null &&
    params?.product_id !== ""
  ) {
    queryParams.set("product_id", String(params.product_id));
  }
  if (
    params?.is_starred !== undefined &&
    params?.is_starred !== null &&
    params?.is_starred !== ""
  ) {
    queryParams.set("is_starred", String(params.is_starred));
  }
  if (params?.follow_up_date) {
    queryParams.set("follow_up_date", params.follow_up_date);
  }

  const qs = queryParams.toString();
  const url = qs ? `/lead-list?${qs}` : "/lead-list";

  const response = await api.get<LeadListResponse>(url);
  return response.data;
};

export const getLeadById = async (id: string | number) => {
  const response = await api.get(`/leads/${id}`);
  return response.data;
};

/**
 * Fetch lead details by ID
 * GET /view-lead?id=:id
 */
export const viewLead = async (
  id: string | number,
): Promise<ViewLeadResponse> => {
  const response = await api.get<ViewLeadResponse>(`/view-lead?id=${id}`);
  return response.data;
};

/**
 * Create a new lead via backend API
 * POST /create-lead
 */
export const createLead = async (
  payload: CreateLeadPayload,
): Promise<CreateLeadResponse> => {
  const body: Record<string, unknown> = {
    customer_name: payload.customer_name.trim(),
    phone: payload.phone.trim(),
  };

  if (
    payload.lead_channel_id !== undefined &&
    payload.lead_channel_id !== null &&
    payload.lead_channel_id !== ""
  ) {
    body.lead_channel_id = Number(payload.lead_channel_id);
  }

  if (
    payload.lead_status_id !== undefined &&
    payload.lead_status_id !== null &&
    payload.lead_status_id !== ""
  ) {
    body.lead_status_id = Number(payload.lead_status_id);
  }

  if (
    payload.product_id !== undefined &&
    payload.product_id !== null &&
    payload.product_id !== ""
  ) {
    body.product_id = Number(payload.product_id);
  }

  if (payload.remarks && payload.remarks.trim()) {
    body.remarks = payload.remarks.trim();
  }

  if (payload.email && payload.email.trim()) {
    body.email = payload.email.trim().toLowerCase();
  }

  if (payload.company && payload.company.trim()) {
    body.company = payload.company.trim();
  }

  if (payload.location && payload.location.trim()) {
    body.location = payload.location.trim();
  }

  const response = await api.post<CreateLeadResponse>("/create-lead", body);
  return response.data;
};

/**
 * Update lead via backend API
 * PUT /update-lead
 */
export const updateLead = async (
  payload: UpdateLeadPayload,
): Promise<UpdateLeadResponse> => {
  const body: Record<string, unknown> = {
    id: Number(payload.id),
    customer_name: payload.customer_name.trim(),
    phone: payload.phone.trim(),
  };

  if (
    payload.lead_channel_id !== undefined &&
    payload.lead_channel_id !== null &&
    payload.lead_channel_id !== ""
  ) {
    body.lead_channel_id = Number(payload.lead_channel_id);
  }

  if (payload.remarks !== undefined && payload.remarks !== null) {
    body.remarks = payload.remarks.trim();
  }

  if (payload.email !== undefined && payload.email !== null) {
    body.email = payload.email.trim();
  }

  if (payload.company !== undefined && payload.company !== null) {
    body.company = payload.company.trim();
  }

  if (payload.location !== undefined && payload.location !== null) {
    body.location = payload.location.trim();
  }

  if (
    payload.product_id !== undefined &&
    payload.product_id !== null &&
    payload.product_id !== ""
  ) {
    body.product_id = Number(payload.product_id);
  } else if (payload.product_id === null || payload.product_id === "") {
    body.product_id = null;
  }

  const response = await api.put<UpdateLeadResponse>("/update-lead", body);
  return response.data;
};

/**
 * Update lead status via backend API
 * POST /update-lead-status
 */
export const updateLeadStatus = async (
  payload: UpdateLeadStatusPayload,
): Promise<UpdateLeadStatusResponse> => {
  const body: Record<string, unknown> = {
    id: Number(payload.id),
    lead_status_id: Number(payload.lead_status_id),
  };

  if (payload.next_follow_up_date) {
    body.next_follow_up_date = payload.next_follow_up_date;
  }
  if (payload.next_follow_up_time) {
    body.next_follow_up_time = payload.next_follow_up_time;
  }
  if (payload.remarks !== undefined && payload.remarks !== null) {
    body.remarks = payload.remarks.trim();
  }

  const response = await api.post<UpdateLeadStatusResponse>(
    "/update-lead-status",
    body,
  );
  return response.data;
};

/**
 * Delete a lead via backend API
 * DELETE /delete-lead
 * Body: { id: number }
 */
export const deleteLead = async (
  id: string | number,
): Promise<DeleteLeadResponse> => {
  const response = await api.delete<DeleteLeadResponse>("/delete-lead", {
    data: { id: Number(id) },
  });
  return response.data;
};

// ============================================================
// PRODUCTS API
// ============================================================

/**
 * Fetch product filter options (product_units, product_categories, product_status)
 * GET /product-filters
 */
export const getProductFilters = async (): Promise<ProductFiltersData> => {
  const response = await api.get<ProductFiltersResponse>("/product-filters");
  if (response.data?.status && response.data?.data) {
    return response.data.data;
  }
  return {
    product_units: [],
    product_categories: [],
    product_status: [],
  };
};

export const getProducts = async () => {
  const response = await api.get("/products");
  return response.data;
};

/**
 * Fetch product list with search, status filtering, and pagination
 * GET /product-list
 */
export const getProductList = async (
  params?: ProductListParams,
): Promise<ProductListResponse> => {
  const queryParams: Record<string, string | number> = {
    per_page: params?.per_page ?? 10,
    page: params?.page ?? 1,
    search: params?.search ?? "",
    status:
      params?.status !== undefined &&
      params?.status !== null &&
      params?.status !== "All"
        ? params.status
        : "",
  };

  const response = await api.get<ProductListResponse>("/product-list", {
    params: queryParams,
  });
  return response.data;
};

export const getProductById = async (id: string | number) => {
  const response = await api.get(`/products/${id}`);
  return response.data;
};

/**
 * Create a new product via backend API
 * POST /create-product
 */
export const createProduct = async (
  payload: CreateProductPayload,
): Promise<CreateProductResponse> => {
  const body: Record<string, unknown> = {
    name: payload.name.trim(),
    item_code: payload.item_code.trim(),
    selling_price: Number(payload.selling_price),
    status: Number(payload.status),
  };

  if (
    payload.category_id !== undefined &&
    payload.category_id !== "" &&
    payload.category_id !== null
  ) {
    body.category_id = Number(payload.category_id);
  }

  if (
    payload.unit_id !== undefined &&
    payload.unit_id !== "" &&
    payload.unit_id !== null
  ) {
    body.unit_id = Number(payload.unit_id);
  }

  if (payload.mrp !== undefined && payload.mrp !== "" && payload.mrp !== null) {
    body.mrp = Number(payload.mrp);
  }

  if (payload.initial_stock !== undefined && payload.initial_stock !== "") {
    body.initial_stock = Number(payload.initial_stock);
  }

  if (payload.description) {
    body.description = payload.description.trim();
  }

  const response = await api.post<CreateProductResponse>(
    "/create-product",
    body,
  );
  return response.data;
};

/**
 * View product details directly from API
 * POST /view-product with body { "id": id }
 */
export const viewProduct = async (
  id: number | string,
): Promise<ViewProductDetail> => {
  const response = await api.post<ViewProductResponse>("/view-product", {
    id: Number(id),
  });
  if (response.data?.status && response.data?.data) {
    return response.data.data;
  }
  throw new Error(response.data?.message || "Failed to load product details.");
};

/**
 * Update an existing product via backend API
 * PUT /update-product
 */
export const updateProduct = async (
  payload: UpdateProductPayload,
): Promise<UpdateProductResponse> => {
  const body: Record<string, unknown> = {
    id: Number(payload.id),
    name: payload.name.trim(),
    item_code: payload.item_code.trim(),
    selling_price: Number(payload.selling_price),
    status: Number(payload.status),
  };

  if (
    payload.category_id !== undefined &&
    payload.category_id !== "" &&
    payload.category_id !== null
  ) {
    body.category_id = Number(payload.category_id);
  } else {
    body.category_id = null;
  }

  if (
    payload.unit_id !== undefined &&
    payload.unit_id !== "" &&
    payload.unit_id !== null
  ) {
    body.unit_id = Number(payload.unit_id);
  } else {
    body.unit_id = null;
  }

  if (payload.mrp !== undefined && payload.mrp !== "" && payload.mrp !== null) {
    body.mrp = Number(payload.mrp);
  } else {
    body.mrp = null;
  }

  if (payload.initial_stock !== undefined && payload.initial_stock !== "") {
    body.initial_stock = Number(payload.initial_stock);
  }

  if (payload.description !== undefined) {
    body.description = payload.description.trim();
  }

  const response = await api.put<UpdateProductResponse>(
    "/update-product",
    body,
  );
  return response.data;
};

/**
 * Delete a product via backend API
 * DELETE /delete-product with body { "id": id }
 */
export const deleteProduct = async (
  id: string | number,
): Promise<DeleteProductResponse> => {
  const response = await api.delete<DeleteProductResponse>("/delete-product", {
    data: { id: Number(id) },
  });
  return response.data;
};

// ============================================================
// AUTH API
// ============================================================

export const login = async (credentials: {
  email: string;
  password?: string;
}) => {
  const response = await api.post<LoginApiResponse>("/auth/login", credentials);
  const resData = response.data;

  const token = resData?.data?.token;
  const apiUser = resData?.data?.user;

  if (token && typeof window !== "undefined") {
    sessionStorage.setItem("greenvedha_token", token);
    localStorage.setItem("greenvedha_token", token);
  }

  if (apiUser && typeof window !== "undefined") {
    const sessionUser: User = {
      id: apiUser.id,
      name: apiUser.name,
      email: apiUser.email,
      role: apiUser.role_name === "super_admin" ? "super_admin" : "staff",
      employee_id: apiUser.employee_id,
      employee_name: apiUser.employee_name,
      department_id: apiUser.department_id,
      department_name: apiUser.department_name,
      designation_id: apiUser.designation_id,
      designation_name: apiUser.designation_name,
      role_id: apiUser.role_id,
      role_name: apiUser.role_name,
      role_display_name: apiUser.role_display_name,
      token,
    };

    sessionStorage.setItem("greenvedha_user", JSON.stringify(sessionUser));
    localStorage.setItem("greenvedha_user", JSON.stringify(sessionUser));
  }

  return resData;
};

/**
 * Logout user session via API
 * POST /auth/logout
 */
export const logout = async (): Promise<LogoutApiResponse | void> => {
  try {
    const response = await api.post<LogoutApiResponse>("/auth/logout");
    return response.data;
  } catch (error) {
    console.error("Failed to call logout API:", error);
  } finally {
    if (typeof window !== "undefined") {
      sessionStorage.removeItem("greenvedha_token");
      localStorage.removeItem("greenvedha_token");
      sessionStorage.removeItem("greenvedha_user");
      localStorage.removeItem("greenvedha_user");
    }
  }
};

// ============================================================
// EMPLOYEE / STAFF API
// ============================================================

/**
 * Fetch employee filter options (departments, designations, roles) directly from API
 */
export const getEmployeeFilters = async (): Promise<EmployeeFiltersData> => {
  const response = await api.get<EmployeeFiltersResponse>("/employee-filters");
  if (response.data?.status && response.data?.data) {
    return response.data.data;
  }
  return {
    departments: [],
    designations: [],
    roles: [],
  };
};

/**
 * Fetch employee list with search and pagination
 */
export const getEmployeeList = async (
  params?: EmployeeListParams,
): Promise<EmployeeListResponse> => {
  const response = await api.get<EmployeeListResponse>("/employee-list", {
    params: {
      search: params?.search ?? "",
      page: params?.page ?? 1,
      per_page: params?.per_page ?? 10,
    },
  });
  return response.data;
};

/**
 * Create a new employee / staff member via backend API
 */
export const createEmployee = async (
  payload: CreateEmployeePayload,
): Promise<CreateEmployeeResponse> => {
  const body: Record<string, unknown> = {
    employee_name: payload.employee_name.trim(),
    department: Number(payload.department),
    designation: Number(payload.designation),
    user_name: payload.user_name.trim(),
    email: payload.email.trim().toLowerCase(),
    phone: payload.phone.trim(),
    role: Number(payload.role),
    status: String(payload.status ?? "1"),
    password: payload.password,
  };

  if (payload.joining_date) {
    body.joining_date = payload.joining_date;
  }

  if (
    payload.salary !== undefined &&
    payload.salary !== "" &&
    payload.salary !== null
  ) {
    body.salary = Number(payload.salary);
  }

  const response = await api.post<CreateEmployeeResponse>(
    "/create-employee",
    body,
  );
  return response.data;
};

/**
 * View employee details directly from API
 * POST /view-employee with body { "id": id }
 */
export const viewEmployee = async (
  id: number | string,
): Promise<ViewEmployeeDetail> => {
  const response = await api.post<ViewEmployeeResponse>("/view-employee", {
    id: Number(id),
  });
  if (response.data?.status && response.data?.data) {
    return response.data.data;
  }
  throw new Error(response.data?.message || "Failed to load employee details.");
};

/**
 * Update an existing employee via API
 * PUT /update-employee
 */
export const updateEmployee = async (
  payload: UpdateEmployeePayload,
): Promise<UpdateEmployeeResponse> => {
  const body: Record<string, unknown> = {
    id: Number(payload.id),
    employee_name: payload.employee_name.trim(),
    department: Number(payload.department),
    designation: Number(payload.designation),
    user_name: payload.user_name.trim(),
    email: payload.email.trim().toLowerCase(),
    phone: payload.phone.trim(),
    role: Number(payload.role),
    status: Number(payload.status),
  };

  if (
    payload.salary !== undefined &&
    payload.salary !== "" &&
    payload.salary !== null
  ) {
    body.salary = Number(payload.salary);
  } else {
    body.salary = null;
  }

  if (payload.joining_date) {
    body.joining_date = payload.joining_date;
  } else {
    body.joining_date = null;
  }

  if (payload.password) {
    body.password = payload.password;
    if (payload.current_password) {
      body.current_password = payload.current_password;
    }
  }

  const response = await api.put<UpdateEmployeeResponse>(
    "/update-employee",
    body,
  );
  return response.data;
};

/**
 * Delete an employee via API
 * DELETE /delete-employee with body { "id": id }
 */
export const deleteEmployee = async (
  id: number | string,
): Promise<DeleteEmployeeResponse> => {
  const response = await api.delete<DeleteEmployeeResponse>(
    "/delete-employee",
    {
      data: { id: Number(id) },
    },
  );
  return response.data;
};

// ============================================================
// ORDERS API
// ============================================================

/**
 * Fetch order filter options (products, order_statuses, payment_methods, payment_statuses)
 * GET /order-filters
 */
export const getOrderFilters = async (): Promise<OrderFiltersData> => {
  const response = await api.get<OrderFiltersResponse>("/order-filters");
  if (response.data?.status && response.data?.data) {
    return response.data.data;
  }
  return {
    products: [],
    order_statuses: [],
    payment_methods: [],
    payment_statuses: [],
  };
};

/**
 * Fetch order list with pagination, search, and filters
 * GET /order-list?search=&order_status_id=&product_id=&payment_method=&payment_status=&page=1&per_page=15
 */
export const getOrderList = async (
  params?: OrderListParams,
): Promise<OrderListResponse> => {
  const queryParams = new URLSearchParams();

  if (params?.page) {
    queryParams.set("page", String(params.page));
  }
  if (params?.per_page) {
    queryParams.set("per_page", String(params.per_page));
  }
  if (params?.search !== undefined && params?.search !== null) {
    queryParams.set("search", params.search.trim());
  }
  if (
    params?.order_status_id !== undefined &&
    params?.order_status_id !== null &&
    params?.order_status_id !== ""
  ) {
    queryParams.set("order_status_id", String(params.order_status_id));
  }
  if (
    params?.product_id !== undefined &&
    params?.product_id !== null &&
    params?.product_id !== ""
  ) {
    queryParams.set("product_id", String(params.product_id));
  }
  if (params?.payment_method) {
    queryParams.set("payment_method", params.payment_method);
  }
  if (params?.payment_status) {
    queryParams.set("payment_status", params.payment_status);
  }
  if (params?.follow_up_date) {
    queryParams.set("follow_up_date", params.follow_up_date);
  }

  const qs = queryParams.toString();
  const url = qs ? `/order-list?${qs}` : "/order-list";

  const response = await api.get<OrderListResponse>(url);
  return response.data;
};

/**
 * Create a new order via backend API
 * POST /create-order
 */
export const createOrder = async (
  payload: CreateOrderPayload,
): Promise<CreateOrderResponse> => {
  const body: Record<string, unknown> = {
    lead_id:
      payload.lead_id !== undefined &&
      payload.lead_id !== null &&
      payload.lead_id !== ""
        ? Number(payload.lead_id)
        : null,
    customer_id:
      payload.customer_id !== undefined &&
      payload.customer_id !== null &&
      payload.customer_id !== ""
        ? Number(payload.customer_id)
        : null,
    product_id: Number(payload.product_id),
    quantity: Number(payload.quantity),
    unit_price: Number(payload.unit_price),
    discount: Number(payload.discount ?? 0),
    total_price: Number(payload.total_price),
    delivery_address: payload.delivery_address.trim(),
    payment_method: payload.payment_method,
    payment_status: payload.payment_status,
  };

  if (
    payload.previous_order_id !== undefined &&
    payload.previous_order_id !== null &&
    payload.previous_order_id !== ""
  ) {
    body.previous_order_id = Number(payload.previous_order_id);
  }

  if (payload.remarks && payload.remarks.trim()) {
    body.remarks = payload.remarks.trim();
  }

  const response = await api.post<CreateOrderResponse>("/create-order", body);
  return response.data;
};

/**
 * Fetch order details by ID
 * GET /view-order?id=:id
 */
export const viewOrder = async (
  id: string | number,
): Promise<ViewOrderData> => {
  const response = await api.get<ViewOrderResponse>(`/view-order?id=${id}`);
  if (response.data?.status && response.data?.data) {
    return response.data.data;
  }
  throw new Error(response.data?.message || "Failed to load order details.");
};

/**
 * Update an existing order via backend API
 * PUT /update-order
 */
export const updateOrder = async (
  payload: UpdateOrderPayload,
): Promise<UpdateOrderResponse> => {
  const body: Record<string, unknown> = {
    id: Number(payload.id),
    quantity: Number(payload.quantity),
    unit_price: Number(payload.unit_price),
    discount: Number(payload.discount ?? 0),
    total_price: Number(payload.total_price),
    delivery_address: payload.delivery_address.trim(),
    payment_method: payload.payment_method,
    payment_status: payload.payment_status,
  };

  if (payload.remarks !== undefined) {
    body.remarks = payload.remarks.trim();
  }

  const response = await api.put<UpdateOrderResponse>("/update-order", body);
  return response.data;
};

/**
 * Update order status & schedule follow-up via backend API
 * POST /update-order-status
 */
export const updateOrderStatus = async (
  payload: UpdateOrderStatusPayload,
): Promise<UpdateOrderStatusResponse> => {
  const body: Record<string, unknown> = {
    order_id: Number(payload.order_id),
    status_id: Number(payload.status_id),
    status_slug: payload.status_slug,
    call_outcome: payload.call_outcome || null,
    next_follow_up_date: payload.next_follow_up_date || null,
    next_follow_up_time: payload.next_follow_up_time || null,
    actual_delivery_date: payload.actual_delivery_date || null,
    remarks: payload.remarks ? payload.remarks.trim() : "",
  };

  const response = await api.post<UpdateOrderStatusResponse>(
    "/update-order-status",
    body,
  );
  return response.data;
};

/**
 * Delete an order via backend API
 * DELETE /delete-order with body { "id": id }
 */
export const deleteOrder = async (
  id: string | number,
): Promise<DeleteOrderResponse> => {
  const response = await api.delete<DeleteOrderResponse>("/delete-order", {
    data: { id: Number(id) },
  });
  return response.data;
};

// ============================================================
// CUSTOMERS API
// ============================================================

/**
 * Fetch customer list with pagination and search
 * GET /customer-list?search=&created_by=&page=1&per_page=15
 */
export const getCustomerList = async (
  params?: CustomerListParams,
): Promise<CustomerListResponse> => {
  const queryParams = new URLSearchParams();

  if (params?.page) {
    queryParams.set("page", String(params.page));
  }
  if (params?.per_page) {
    queryParams.set("per_page", String(params.per_page));
  }
  if (params?.search !== undefined && params?.search !== null) {
    queryParams.set("search", params.search.trim());
  }
  if (
    params?.created_by !== undefined &&
    params?.created_by !== null &&
    params?.created_by !== ""
  ) {
    queryParams.set("created_by", String(params.created_by));
  }

  const qs = queryParams.toString();
  const url = qs ? `/customer-list?${qs}` : "/customer-list";

  const response = await api.get<CustomerListResponse>(url);
  return response.data;
};

/**
 * Fetch customer details by ID
 * GET /view-customer?id=:id
 */
export const viewCustomer = async (
  id: string | number,
): Promise<ViewCustomerData> => {
  const response = await api.get<ViewCustomerResponse>(
    `/view-customer?id=${id}`,
  );
  if (response.data?.status && response.data?.data) {
    return response.data.data;
  }
  throw new Error(response.data?.message || "Failed to load customer details.");
};

/**
 * Update customer details via backend API
 * PUT /update-customer
 */
export const updateCustomer = async (
  payload: UpdateCustomerPayload,
): Promise<UpdateCustomerResponse> => {
  const body: Record<string, unknown> = {
    id: Number(payload.id),
    name: payload.name.trim(),
    phone: payload.phone.trim(),
    email:
      payload.email && payload.email.trim()
        ? payload.email.trim().toLowerCase()
        : null,
    delivery_address: payload.delivery_address.trim(),
  };

  const response = await api.put<UpdateCustomerResponse>(
    "/update-customer",
    body,
  );
  return response.data;
};

// ============================================================
// DASHBOARD API
// ============================================================

/**
 * Fetch role-based dashboard data (super_admin or staff)
 * GET /dashboard?from=YYYY-MM-DD&to=YYYY-MM-DD
 */
export const getDashboard = async (
  params?: DashboardParams,
): Promise<DashboardResponse> => {
  const queryParams = new URLSearchParams();

  if (params?.from) {
    queryParams.set("from", params.from);
  }
  if (params?.to) {
    queryParams.set("to", params.to);
  }

  const qs = queryParams.toString();
  const url = qs ? `/dashboard?${qs}` : "/dashboard";
  const response = await api.get<DashboardResponse>(url);
  return response.data;
};

/**
 * Fetch Staff Leaderboard (Super Admin Only)
 * GET /dashboard/staff-leaderboard?from=YYYY-MM-DD&to=YYYY-MM-DD
 */
export const getStaffLeaderboard = async (
  params?: StaffLeaderboardParams,
): Promise<StaffLeaderboardResponse> => {
  const queryParams = new URLSearchParams();

  if (params?.from) {
    queryParams.set("from", params.from);
  }
  if (params?.to) {
    queryParams.set("to", params.to);
  }

  const qs = queryParams.toString();
  const url = qs
    ? `/dashboard/staff-leaderboard?${qs}`
    : "/dashboard/staff-leaderboard";
  const response = await api.get<StaffLeaderboardResponse>(url);
  return response.data;
};

// ============================================================
// REPORTS API (SUPER ADMIN ONLY)
// ============================================================

/**
 * Fetch Employee Performance Report List
 * GET /reports/employee-performance
 */
export const getEmployeePerformanceList = async (
  params: EmployeePerformanceListParams = {},
): Promise<EmployeePerformanceListResponse> => {
  const queryParams = new URLSearchParams();

  if (params.from) queryParams.set("from", params.from);
  if (params.to) queryParams.set("to", params.to);
  if (params.search?.trim()) queryParams.set("search", params.search.trim());
  if (params.department_id !== undefined && params.department_id !== "") {
    queryParams.set("department_id", String(params.department_id));
  }
  if (params.designation_id !== undefined && params.designation_id !== "") {
    queryParams.set("designation_id", String(params.designation_id));
  }
  if (params.status !== undefined && params.status !== "") {
    queryParams.set("status", String(params.status));
  }
  if (params.sort_by) queryParams.set("sort_by", params.sort_by);
  if (params.sort_dir) queryParams.set("sort_dir", params.sort_dir);
  queryParams.set("page", String(params.page ?? 1));
  queryParams.set("per_page", String(params.per_page ?? 15));

  const response = await api.get<EmployeePerformanceListResponse>(
    `/reports/employee-performance?${queryParams.toString()}`,
  );
  return response.data;
};

/**
 * Fetch Employee Performance Report View
 * GET /reports/employee-performance/{id}
 */
export const getEmployeePerformanceView = async (
  id: string | number,
  params: EmployeePerformanceViewParams = {},
): Promise<EmployeePerformanceViewResponse> => {
  const queryParams = new URLSearchParams();

  if (params.from) queryParams.set("from", params.from);
  if (params.to) queryParams.set("to", params.to);

  const qs = queryParams.toString();
  const url = qs
    ? `/reports/employee-performance/${id}?${qs}`
    : `/reports/employee-performance/${id}`;

  const response = await api.get<EmployeePerformanceViewResponse>(url);
  return response.data;
};
