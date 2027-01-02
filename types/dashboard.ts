// ============================================================
// DASHBOARD API TYPES (SUPER ADMIN & STAFF)
// ============================================================

export interface DashboardParams {
  from?: string;
  to?: string;
}

export interface DashboardSummaryCards {
  total_leads?: number;
  new_leads?: number;
  total_staff?: number;
  active_staff?: number;
  follow_ups?: number;
  follow_ups_today?: number;
  overdue_follow_ups?: number;
  order_follow_ups?: number;
  confirmed_leads?: number;
  orders_count?: number;
}

export interface DashboardTodaysOverview {
  today_created_leads?: number;
  today_updated_leads?: number;
  today_order_confirmed?: number;
  total_leads?: number;
}

export interface DashboardLeadPerformanceItem {
  status_id?: number;
  name?: string;
  label?: string;
  slug?: string;
  color?: string;
  count?: number;
  value?: number;
  percentage?: number;
}

export interface DashboardTeamMemberItem {
  id: number | string;
  name: string;
  role?: string | null;
  designation?: string | null;
  department?: string | null;
  status?: number | string;
  status_text?: string | null;
  is_active?: boolean;
}

export interface DashboardRecentLeadItem {
  id: number | string;
  lead_code?: string;
  customer_name?: string;
  name?: string;
  channel?: string;
  source?: string;
  status?:
    | string
    | {
        name: string;
        slug?: string;
        color?: string;
      };
  lead_status?: string;
  status_color?: string;
  created_at?: string;
}

export interface DashboardOrderStatusCount {
  status_id: number;
  name: string;
  slug: string;
  count: number;
}

export interface DashboardPaymentSummary {
  cod_count: number;
  prepaid_count: number;
  paid_amount: number | string;
  unpaid_amount: number | string;
}

export interface DashboardOrderSummary {
  total_orders: number;
  total_revenue: number | string;
  today_revenue: number | string;
  this_month_revenue: number | string;
  average_order_value: number | string;
  orders_by_status?: DashboardOrderStatusCount[];
  payment_summary?: DashboardPaymentSummary;
}

export interface DashboardMonthlyRevenueItem {
  month: string;
  label: string;
  orders_count: number;
  revenue: number;
}

export interface DashboardConversionSummary {
  total_leads: number;
  converted_leads: number;
  conversion_rate: number;
}

export interface DashboardInventoryAlertProduct {
  id: number | string;
  name: string;
  item_code?: string;
  sku?: string;
  stock?: number;
  initial_stock?: number;
}

export interface DashboardInventoryAlerts {
  out_of_stock_count: number;
  low_stock_threshold: number;
  low_stock_products?: DashboardInventoryAlertProduct[];
}

export interface DashboardLeaderboardItem {
  user_id?: number | string;
  id?: number | string;
  name: string;
  assigned_leads?: number;
  converted_leads?: number;
  orders_count?: number;
  revenue?: number | string;
  conversion_rate?: number | string;
}

export interface DashboardFollowUpItem {
  id: number | string;
  lead_code?: string;
  name?: string;
  customer_name?: string;
  phone?: string;
  status?:
    | string
    | {
        name: string;
        slug?: string;
        color?: string;
      };
  lead_status?: string;
  status_color?: string;
  next_follow_up?: string;
  next_follow_up_date?: string;
  next_follow_up_time?: string;
  remarks?: string | null;
  days_overdue?: number;
}

export interface DashboardPersonalPerformance {
  total_revenue?: number | string;
  this_month_revenue?: number | string;
  today_revenue?: number | string;
  orders_count?: number;
  total_orders?: number;
  conversion_rate?: number;
  converted_leads?: number;
  total_leads?: number;
}

export interface DashboardOrderFollowUpItem {
  id: number;
  order_id: number;
  reference_number?: string;
  customer_name?: string;
  phone?: string;
  followup_type?: string;
  attempt_number?: number;
  scheduled_date?: string;
  scheduled_time?: string | null;
  is_overdue?: boolean;
  days_overdue?: number;
  remarks?: string | null;
  status?:
    | string
    | {
        name: string;
        slug?: string;
        color?: string;
      };
}

export interface DashboardData {
  role?: string;
  summary_cards?: DashboardSummaryCards;
  todays_overview?: DashboardTodaysOverview;
  lead_performance?: DashboardLeadPerformanceItem[];
  team_members?: DashboardTeamMemberItem[];
  recent_leads?: DashboardRecentLeadItem[];
  order_summary?: DashboardOrderSummary;
  monthly_revenue?: DashboardMonthlyRevenueItem[];
  conversion_summary?: DashboardConversionSummary;
  inventory_alerts?: DashboardInventoryAlerts;
  staff_leaderboard?: DashboardLeaderboardItem[];
  // Staff-specific sections
  todays_follow_ups?: DashboardFollowUpItem[];
  overdue_lead_follow_ups?:
    | DashboardFollowUpItem[]
    | { count?: number; items?: DashboardFollowUpItem[] };
  order_follow_ups?:
    | DashboardOrderFollowUpItem[]
    | { count?: number; items?: DashboardOrderFollowUpItem[] };
  my_lead_status?: DashboardLeadPerformanceItem[];
  personal_performance?: DashboardPersonalPerformance;
}

export interface DashboardResponse {
  status: boolean;
  message: string;
  data: DashboardData;
}

export interface StaffLeaderboardParams {
  from?: string;
  to?: string;
}

export interface StaffLeaderboardResponse {
  status: boolean;
  message: string;
  data: {
    period?: {
      from?: string;
      to?: string;
      label?: string;
    };
    staff_leaderboard?: DashboardLeaderboardItem[];
  };
}
