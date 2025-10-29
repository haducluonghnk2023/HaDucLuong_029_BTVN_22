import { API_BASE, API_PREFIX } from "../constants/config";

export interface ApiResponse<T> {
  status: string;
  code: number;
  data: T;
}

async function http<T>(path: string, options?: RequestInit): Promise<T> {
  const url = `${API_BASE}${API_PREFIX}${path}`;
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    ...options,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`HTTP ${res.status} ${res.statusText} at ${url}\n${text}`);
  }

  const raw = await res.text();
  if (!raw) return undefined as unknown as T;
  const json = JSON.parse(raw) as ApiResponse<T>;
  return json.data;
}

export const api = {
  get: <T>(path: string) => http<T>(path),
  post: <T>(path: string, body: unknown) =>
    http<T>(path, { method: "POST", body: JSON.stringify(body) }),
  put: <T>(path: string, body: unknown) =>
    http<T>(path, { method: "PUT", body: JSON.stringify(body) }),
  patch: <T>(path: string, body: unknown) =>
    http<T>(path, { method: "PATCH", body: JSON.stringify(body) }),
  delete: <T>(path: string) => http<T>(path, { method: "DELETE" }),
};


