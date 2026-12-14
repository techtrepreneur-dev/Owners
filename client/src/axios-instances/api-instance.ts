import axios from "axios";

import { queryClient } from "@/lib/query-client";

// The one axios client. The session is an httpOnly cookie set by the API, so there is no
// Authorization header: withCredentials makes the browser send the cookie itself.
const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL,
  timeout: 10000,
  withCredentials: true,
});

// A 401 outside /auth/* means the session expired: start over at sign-in.
// /auth/* is skipped: its 401s are expected (wrong password, /auth/user while signed out),
// and redirecting on /auth/user would loop.
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const url: string = error?.config?.url ?? "";
    if (error?.response?.status === 401 && !url.startsWith("/auth/") && typeof window !== "undefined") {
      queryClient.clear();
      const next = encodeURIComponent(window.location.pathname + window.location.search);
      window.location.href = `/signin?next=${next}`;
    }
    return Promise.reject(error);
  },
);

export default apiClient;
