import api from "~/shared/api/axiosInstance";

export async function logoutRequest(): Promise<void> {
  const refresh = localStorage.getItem("refresh_token");
  if (!refresh) return;
  try {
    await api.post("/api/auth/logout/", { refresh });
  } catch {
    /* ignore */
  }
}
