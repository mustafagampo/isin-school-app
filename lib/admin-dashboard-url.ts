import { Linking, Platform } from "react-native";

export const ADMIN_DASHBOARD_PATH = "/admin-dashboard";
export const ADMIN_LOGIN_REDIRECT_KEY = "isin-admin-dashboard-login-return";
export const DEFAULT_ADMIN_DASHBOARD_URL = `https://isinschool-acmgzydv.manus.space${ADMIN_DASHBOARD_PATH}`;

export function getAdminDashboardUrl() {
  const configured = process.env.EXPO_PUBLIC_ADMIN_DASHBOARD_URL?.trim();
  if (configured) return configured.replace(/\/$/, "") + ADMIN_DASHBOARD_PATH;
  if (Platform.OS === "web" && typeof window !== "undefined") return new URL(ADMIN_DASHBOARD_PATH, window.location.origin).toString();
  return DEFAULT_ADMIN_DASHBOARD_URL;
}

export async function openAdminDashboard() {
  await Linking.openURL(getAdminDashboardUrl());
}
