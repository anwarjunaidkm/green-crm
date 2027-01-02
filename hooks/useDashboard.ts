"use client";

import { useQuery } from "@tanstack/react-query";
import { getDashboard, getStaffLeaderboard } from "@/services/apiService";
import type {
  DashboardParams,
  DashboardResponse,
  StaffLeaderboardParams,
  StaffLeaderboardResponse,
} from "@/types/dashboard";

export const dashboardKeys = {
  all: ["dashboard"] as const,
  filtered: (params: DashboardParams) => [...dashboardKeys.all, params] as const,
  staffLeaderboard: (params: StaffLeaderboardParams) =>
    [...dashboardKeys.all, "staff-leaderboard", params] as const,
};

export function useDashboard(params: DashboardParams = {}) {
  return useQuery<DashboardResponse>({
    queryKey: dashboardKeys.filtered(params),
    queryFn: () => getDashboard(params),
    staleTime: 0,
    refetchOnMount: "always",
  });
}

export function useStaffLeaderboard(params: StaffLeaderboardParams = {}) {
  return useQuery<StaffLeaderboardResponse>({
    queryKey: dashboardKeys.staffLeaderboard(params),
    queryFn: () => getStaffLeaderboard(params),
    staleTime: 0,
    refetchOnMount: "always",
  });
}
