// ============================================================
// EMPLOYEE PERFORMANCE REPORT TYPES
// ============================================================

export interface ReportPeriod {
  from?: string;
  to?: string;
  label?: string;
}

export interface ReportPagination {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
  from?: number | null;
  to?: number | null;
  has_more_pages?: boolean;
}

export interface EmployeePerformanceListParams {
  from?: string;
  to?: string;
  search?: string;
  department_id?: number | string;
  designation_id?: number | string;
  status?: number | string;
  sort_by?: string;
  sort_dir?: "asc" | "desc";
  page?: number;
  per_page?: number;
}

export interface EmployeePerformanceSummary {
  total_employees?: number;
  active_employees?: number;
  assigned_leads?: number;
  converted_leads?: number;
  orders_count?: number;
  total_revenue?: number | string;
  average_order_value?: number | string;
}

export interface EmployeePerformanceItem {
  user_id: number;
  id?: number;
  name: string;
  email?: string | null;
  phone?: string | null;
  department?: string | { id?: number; name?: string } | null;
  designation?: string | { id?: number; name?: string } | null;
  is_active?: boolean;
  assigned_leads?: number;
  converted_leads?: number;
  orders_count?: number;
  revenue?: number | string;
  completed_lead_follow_ups?: number;
  overdue_lead_follow_ups?: number;
  completed_order_follow_ups?: number;
  overdue_order_follow_ups?: number;
  completed_follow_ups?: number;
  overdue_follow_ups?: number;
  last_activity_at?: string | null;
}

export interface EmployeePerformanceListData {
  period?: ReportPeriod;
  sort?: {
    sort_by?: string;
    sort_dir?: string;
  };
  summary?: EmployeePerformanceSummary;
  employees?: EmployeePerformanceItem[];
  pagination?: ReportPagination;
}

export interface EmployeePerformanceListResponse {
  status: boolean;
  message: string;
  data: EmployeePerformanceListData;
}

// ============================================================
// EMPLOYEE PERFORMANCE REPORT VIEW TYPES
// ============================================================

export interface EmployeePerformanceViewParams {
  from?: string;
  to?: string;
}

export interface EmployeePerformanceProfile {
  user_id: number;
  name: string;
  email?: string | null;
  phone?: string | null;
  role?: string | null;
  department?: string | { id?: number; name?: string } | null;
  designation?: string | { id?: number; name?: string } | null;
  joining_date?: string | null;
  is_active?: boolean;
  rank?: number;
  total_employees?: number;
  last_activity_at?: string | null;
}

export interface EmployeePerformanceViewSummary {
  assigned_leads?: number;
  assigned_leads_delta?: number | string | null;
  converted_leads?: number;
  converted_leads_delta?: number | string | null;
  conversion_rate?: number;
  orders_count?: number;
  total_revenue?: number | string;
  revenue_delta?: number | string | null;
  average_order_value?: number | string;
  paid_amount?: number | string;
  unpaid_amount?: number | string;
}

export interface EmployeePerformanceTrendItem {
  key?: string;
  label?: string;
  leads_count?: number;
  orders_count?: number;
  revenue?: number | string;
}

export interface LeadStatusBreakdownItem {
  status_id?: number;
  name?: string;
  slug?: string;
  color?: string;
  count?: number;
  percentage?: number;
}

export interface CallOutcomeItem {
  outcome?: string;
  label?: string;
  calls?: number;
  percentage?: number;
}

export interface CallOutcomesData {
  total_calls?: number;
  items?: CallOutcomeItem[];
}

export interface ReportOrderStatusItem {
  status_id?: number;
  name?: string;
  slug?: string;
  count?: number;
}

export interface ReportOrderSummary {
  orders_by_status?: ReportOrderStatusItem[];
  payment_method?: {
    prepaid_count?: number;
    cod_count?: number;
  };
  payment_status?: {
    paid_amount?: number | string;
    unpaid_amount?: number | string;
  };
}

export interface TopProductItem {
  product_id?: number;
  id?: number;
  name?: string;
  item_code?: string;
  units_sold?: number;
  orders_count?: number;
  revenue?: number | string;
  share_percentage?: number;
}

export interface ReportOverdueItem {
  id?: number;
  order_id?: number;
  lead_id?: number;
  lead_code?: string;
  reference_number?: string;
  customer_name?: string;
  name?: string;
  phone?: string;
  scheduled_date?: string;
  next_follow_up_date?: string;
  days_overdue?: number;
  remarks?: string | null;
}

export interface ReportLeadFollowUpsSummary {
  completed_in_period?: number;
  scheduled_today?: number;
  overdue_count?: number;
  overdue_items?: ReportOverdueItem[];
}

export interface ReportOrderFollowUpsSummary {
  completed_in_period?: number;
  pending_today?: number;
  overdue_count?: number;
  overdue_items?: ReportOverdueItem[];
}

export interface EmployeePerformanceViewData {
  period?: ReportPeriod;
  profile?: EmployeePerformanceProfile;
  summary?: EmployeePerformanceViewSummary;
  trend?: EmployeePerformanceTrendItem[];
  lead_status_breakdown?: LeadStatusBreakdownItem[];
  call_outcomes?: CallOutcomesData;
  order_summary?: ReportOrderSummary;
  top_products?: TopProductItem[];
  lead_follow_ups?: ReportLeadFollowUpsSummary;
  order_follow_ups?: ReportOrderFollowUpsSummary;
}

export interface EmployeePerformanceViewResponse {
  status: boolean;
  message: string;
  data: EmployeePerformanceViewData;
}
