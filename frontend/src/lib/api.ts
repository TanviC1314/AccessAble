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

export interface ReportPhoto {
  id: number;
  storage_path: string;
  uploaded_at: string;
}

export interface Report {
  id: number;
  description: string;
  category: ReportCategory;
  status: ReportStatus;
  latitude: number;
  longitude: number;
  reporter_id: number | null;
  created_at: string;
  photos: ReportPhoto[];
}

export interface CreateReportPayload {
  description: string;
  category: ReportCategory;
  latitude: number;
  longitude: number;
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

export async function getBackendHealth(): Promise<{ status: string }> {
  return parseResponse(await fetch(`${API_BASE_URL}/health`));
}

export async function listReports(): Promise<Report[]> {
  return parseResponse(await fetch(`${API_BASE_URL}/reports`));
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
