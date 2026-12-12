"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";

export type AppUser = {
  id: string;
  name: string;
  email: string;
  role: "OWNER" | "TEACHER" | "STUDENT";
  createdAt: string;
};

export function useUsers() {
  const [users, setUsers] = useState<AppUser[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    api<AppUser[]>("/users")
      .then(setUsers)
      .catch((e: Error) => setError(e.message));
  }, [version]);

  return { users, error, reload: () => setVersion((v) => v + 1) };
}