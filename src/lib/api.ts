const API_URL = process.env.NEXT_PUBLIC_API_URL;

// If several requests get a 401 at the same moment, they must share ONE refresh.
// A refresh token works only once, so two refreshes at the same time would fail.
let refreshing: Promise<boolean> | null = null;

// Ask the backend for a new access token. The browser sends the refresh cookie by itself.
export function refreshAccessToken(): Promise<boolean> {
  if (!refreshing) {
    refreshing = (async () => {
      try {
        const res = await fetch(`${API_URL}/auth/refresh`, {
          method: "POST",
          credentials: "include", // send and receive the cookie
        });
        if (!res.ok) return false;
        const data = (await res.json()) as { accessToken: string };
        sessionStorage.setItem("accessToken", data.accessToken);
        return true;
      } catch {
        return false;
      } finally {
        refreshing = null; // the next 401 may start a new refresh
      }
    })();
  }
  return refreshing;
}

export async function api<T>(
  path: string,
  options: RequestInit = {},
  retry = true, // false on the second try, so we never loop
): Promise<T> {
  const token =
    typeof window !== "undefined" ? sessionStorage.getItem("accessToken") : null;

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: "include", // needed so the browser stores the cookie from /auth/login
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  // 401 on a normal request: try one refresh, then repeat the request.
  // Login and refresh themselves are excluded (a wrong password is also a 401).
  const isAuthCall = path.startsWith("/auth/login") || path.startsWith("/auth/refresh");
  if (res.status === 401 && retry && !isAuthCall && typeof window !== "undefined") {
    if (await refreshAccessToken()) {
      return api<T>(path, options, false); // the new token is read from sessionStorage
    }
    // Refresh failed: the session is over, so clear it
    sessionStorage.removeItem("accessToken");
    sessionStorage.removeItem("user");
  }

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const message = Array.isArray(data?.message) ? data.message.join(", ") : data?.message;
    throw new Error(message ?? `Request failed (${res.status})`);
  }

  return data as T;
}