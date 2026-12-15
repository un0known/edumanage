"use client";

import { useSyncExternalStore } from "react";
import { api } from "@/lib/api";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: "OWNER" | "TEACHER" | "STUDENT";
  institute?: { id: string; name: string; code: string };
};

export const roleLabels = { OWNER: "Institute Owner", TEACHER: "Teacher", STUDENT: "Student" };

const subscribe = () => () => {};

export function useSessionUser(): SessionUser | null {
  // The server has no sessionStorage, so it renders null and the browser fills it in
  const raw = useSyncExternalStore(subscribe, () => sessionStorage.getItem("user"), () => null);
  return raw ? (JSON.parse(raw) as SessionUser) : null;
}

export function clearSession() {
  sessionStorage.removeItem("accessToken");
  sessionStorage.removeItem("user");
}

export async function startSession(accessToken: string) {
  sessionStorage.setItem("accessToken", accessToken);
  const profile = await api<SessionUser>("/auth/me");
  sessionStorage.setItem("user", JSON.stringify(profile));
}