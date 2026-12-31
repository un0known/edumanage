"use client";

import { useSyncExternalStore } from "react";
import { api, refreshAccessToken } from "@/lib/api"; // CHANGED: refreshAccessToken added

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: "OWNER" | "TEACHER" | "STUDENT";
  institute?: { id: string; name: string; code: string };
  phone?: string | null;
};

export const roleLabels = { OWNER: "Institute Owner", TEACHER: "Teacher", STUDENT: "Student" };

// NEW: components that show the user are told when the session changes.
// Before, the list was empty, so a screen never updated after a refresh.
const listeners = new Set<() => void>();
const subscribe = (callback: () => void) => {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
};
function notify() {
  listeners.forEach((callback) => callback());
}

export function useSessionUser(): SessionUser | null {
  // The server has no sessionStorage, so it renders null and the browser fills it in
  const raw = useSyncExternalStore(subscribe, () => sessionStorage.getItem("user"), () => null);
  return raw ? (JSON.parse(raw) as SessionUser) : null;
}

export function clearSession() {
  sessionStorage.removeItem("accessToken");
  sessionStorage.removeItem("user");
  notify(); // NEW
}

// Tell the backend to end the login (deletes the Redis note and the cookie),
// then clear this tab. clearSession() still does the clearing.
export async function logout() {
  try {
    await api("/auth/logout", { method: "POST" });
  } catch {
    // even if the server cannot be reached, still clear this tab
  }
  clearSession();
}

// End the login on EVERY device, then clear this tab
export async function logoutEverywhere() {
  try {
    await api("/auth/logout-all", { method: "POST" });
  } catch {
    // even if the server cannot be reached, still clear this tab
  }
  clearSession();
}

export async function startSession(accessToken: string) {
  sessionStorage.setItem("accessToken", accessToken);
  const profile = await api<SessionUser>("/auth/me");
  sessionStorage.setItem("user", JSON.stringify(profile));
  notify(); // NEW
}

// NEW: used when the app opens. If the tab was closed, sessionStorage is empty,
// so we ask the backend for a new access token using the refresh cookie.
export async function restoreSession(): Promise<boolean> {
  // Already have a session in this tab: nothing to do
  if (sessionStorage.getItem("accessToken") && sessionStorage.getItem("user")) return true;

  // refreshAccessToken saves the new accessToken by itself
  if (!(await refreshAccessToken())) return false;

  const profile = await api<SessionUser>("/auth/me");
  sessionStorage.setItem("user", JSON.stringify(profile));
  notify();
  return true;
}

// Load the profile again from the server, so the name in the header updates
export async function refreshProfile() {
  const profile = await api<SessionUser>("/auth/me");
  sessionStorage.setItem("user", JSON.stringify(profile));
  notify();
}