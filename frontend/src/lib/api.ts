const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";

export type ReportCategory =
  | "blocked_path"
  | "missing_ramp"
  | "broken_lift"
  | "missing_tactile_paving"
  | "inaccessible_entrance"
  | "other";

export type ReportStatus =
  | "submitted"
  | "triaged"
  | "assigned"
  | "in_progress"
  | "resolved"
  | "rejected";

export const CATEGORY_LABELS: Record<ReportCategory, string> = {
  blocked_path: "Blocked path",
  missing_ramp: "Missing ramp",
  broken_lift: "Broken lift",
  missing_tactile_paving: "Missing tactile paving",
  inaccessible_entrance: "Inaccessible entrance",
  other: "Other",
};

export type UserRole = "reporter" | "org_staff" | "admin";

export interface User {
  id: number;
  email: string;
  role: UserRole;
  organisation_id: number | null;
  created_at: string;
}

export interface ReportPhoto {
  id: number;
  storage_path: string;
  uploaded_at: string;
}

export interface ReportStatusHistoryEntry {
  id: number;
  status: ReportStatus;
  changed_by_id: number | null;
  note: string | null;
  changed_at: string;
}

export interface Report {
  id: number;
  description: string;
  category: ReportCategory;
  status: ReportStatus;
  latitude: number;
  longitude: number;
  reporter_id: number | null;
  assigned_to_id: number | null;
  created_at: string;
  photos: ReportPhoto[];
  status_history: ReportStatusHistoryEntry[];
}

export interface CreateReportPayload {
  description: string;
  category: ReportCategory;
  latitude: number;
  longitude: number;
}

export interface ListReportsFilters {
  status?: ReportStatus;
  category?: ReportCategory;
  createdAfter?: string;
  createdBefore?: string;
  search?: string;
  mine?: boolean;
  limit?: number;
  offset?: number;
}

export interface UpdateReportPayload {
  status?: ReportStatus;
  assigned_to_id?: number;
  note?: string;
}

async function parseResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    const detail =
      typeof body?.detail === "string" ? body.detail : JSON.stringify(body?.detail);
    throw new Error(detail || `Request failed with status ${response.status}`);
  }
  return response.json();
}

function authHeaders(token: string | null): HeadersInit {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function getBackendHealth(): Promise<{ status: string }> {
  return parseResponse(await fetch(`${API_BASE_URL}/health`));
}

export async function login(email: string, password: string): Promise<string> {
  const body = new URLSearchParams({ username: email, password });
  const { access_token: accessToken } = await parseResponse<{
    access_token: string;
    token_type: string;
  }>(
    await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    }),
  );
  return accessToken;
}

export async function getCurrentUser(token: string): Promise<User> {
  return parseResponse(
    await fetch(`${API_BASE_URL}/auth/me`, { headers: authHeaders(token) }),
  );
}

export async function changePassword(
  token: string,
  currentPassword: string,
  newPassword: string,
): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/auth/change-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders(token) },
    body: JSON.stringify({ current_password: currentPassword, new_password: newPassword }),
  });
  if (!response.ok) {
    // The endpoint returns 204 No Content on success, so parseResponse's
    // response.json() can't be reused here - it would throw on the empty
    // success body. Only the error path needs to read the response.
    const body = await response.json().catch(() => null);
    const detail =
      typeof body?.detail === "string" ? body.detail : JSON.stringify(body?.detail);
    throw new Error(detail || `Request failed with status ${response.status}`);
  }
}

export async function listReports(
  filters: ListReportsFilters = {},
  token: string | null = null,
): Promise<Report[]> {
  const params = new URLSearchParams();
  if (filters.status) params.set("status", filters.status);
  if (filters.category) params.set("category", filters.category);
  if (filters.createdAfter) params.set("created_after", filters.createdAfter);
  if (filters.createdBefore) params.set("created_before", filters.createdBefore);
  if (filters.search) params.set("search", filters.search);
  if (filters.mine) params.set("mine", "true");
  if (filters.limit) params.set("limit", String(filters.limit));
  if (filters.offset) params.set("offset", String(filters.offset));
  const query = params.toString();
  return parseResponse(
    await fetch(`${API_BASE_URL}/reports${query ? `?${query}` : ""}`, {
      headers: authHeaders(token),
    }),
  );
}

export async function getReport(reportId: number): Promise<Report> {
  return parseResponse(await fetch(`${API_BASE_URL}/reports/${reportId}`));
}

export function reportPhotoUrl(reportId: number, photoId: number): string {
  return `${API_BASE_URL}/reports/${reportId}/photos/${photoId}`;
}

export async function updateReport(
  reportId: number,
  payload: UpdateReportPayload,
  token: string,
): Promise<Report> {
  return parseResponse(
    await fetch(`${API_BASE_URL}/reports/${reportId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", ...authHeaders(token) },
      body: JSON.stringify(payload),
    }),
  );
}

export interface ReportStats {
  total: number;
  by_status: Record<ReportStatus, number>;
  by_category: Record<ReportCategory, number>;
  avg_resolution_hours: number | null;
}

export async function getReportStats(token: string): Promise<ReportStats> {
  return parseResponse(
    await fetch(`${API_BASE_URL}/reports/stats`, { headers: authHeaders(token) }),
  );
}

export async function listStaff(token: string): Promise<User[]> {
  return parseResponse(
    await fetch(`${API_BASE_URL}/organisations/staff`, { headers: authHeaders(token) }),
  );
}

export async function createReport(payload: CreateReportPayload): Promise<Report> {
  return parseResponse(
    await fetch(`${API_BASE_URL}/reports`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),
  );
}

export async function uploadReportPhoto(
  reportId: number,
  file: File,
): Promise<ReportPhoto> {
  const formData = new FormData();
  formData.append("file", file);
  return parseResponse(
    await fetch(`${API_BASE_URL}/reports/${reportId}/photos`, {
      method: "POST",
      body: formData,
    }),
  );
}
