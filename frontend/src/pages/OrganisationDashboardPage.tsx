import type { FormEvent } from "react";
import { useEffect, useState } from "react";

import AccessibilityMap from "../components/map/AccessibilityMap";
import type {
  ListReportsFilters,
  Report,
  ReportCategory,
  ReportStats,
  ReportStatus,
  UpdateReportPayload,
  User,
} from "../lib/api";
import {
  CATEGORY_LABELS,
  getReportStats,
  listReports,
  listStaff,
  reportPhotoUrl,
  updateReport,
} from "../lib/api";
import { useAuth } from "../lib/AuthContext";

const STATUS_OPTIONS: ReportStatus[] = [
  "submitted",
  "triaged",
  "assigned",
  "in_progress",
  "resolved",
  "rejected",
];

const PAGE_SIZE = 50;

const CSV_COLUMNS = [
  "id",
  "category",
  "status",
  "description",
  "latitude",
  "longitude",
  "reporter_id",
  "assigned_to_id",
  "created_at",
] as const;

function csvCell(value: string | number | null): string {
  const text = value === null ? "" : String(value);
  // Quote whenever the cell could otherwise be misread: a comma would split
  // it into extra columns, a quote needs doubling, and a newline would
  // otherwise look like the end of the row.
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function reportsToCsv(reports: Report[]): string {
  const header = CSV_COLUMNS.join(",");
  const rows = reports.map((report) =>
    CSV_COLUMNS.map((column) => csvCell(report[column])).join(","),
  );
  return [header, ...rows].join("\r\n");
}

function downloadCsv(filename: string, csv: string) {
  // Prefix a BOM so Excel opens the file as UTF-8 instead of guessing wrong
  // on any accented characters in a description.
  const blob = new Blob(["\ufeff", csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function formatHours(hours: number): string {
  if (hours < 24) return `${hours.toFixed(1)}h`;
  const days = hours / 24;
  return `${days.toFixed(1)}d`;
}

const CATEGORY_OPTIONS = Object.entries(CATEGORY_LABELS) as [ReportCategory, string][];

function rangeStart(date: string): string {
  return `${date}T00:00:00`;
}

function rangeEnd(date: string): string {
  return `${date}T23:59:59`;
}

interface ReportDetailPanelProps {
  report: Report;
  token: string | null;
  currentUserId: number | null;
  staff: User[];
  onUpdated: (updated: Report) => void;
}

/** Keyed by `report.id` in the parent, so selecting a different report remounts
 * this with fresh initial state instead of needing an effect to resync it. */
function ReportDetailPanel({
  report,
  token,
  currentUserId,
  staff,
  onUpdated,
}: ReportDetailPanelProps) {
  const [statusDraft, setStatusDraft] = useState<ReportStatus>(report.status);
  const [assigneeId, setAssigneeId] = useState(
    report.assigned_to_id !== null ? String(report.assigned_to_id) : "",
  );
  const [note, setNote] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateError, setUpdateError] = useState<string | null>(null);

  async function handleUpdate(event: FormEvent) {
    event.preventDefault();
    if (!token) return;

    const payload: UpdateReportPayload = {};
    if (statusDraft !== report.status) {
      payload.status = statusDraft;
    }
    if (assigneeId.trim()) {
      const parsed = Number(assigneeId);
      if (Number.isInteger(parsed)) payload.assigned_to_id = parsed;
    }
    if (note.trim()) payload.note = note.trim();

    if (payload.status === undefined && payload.assigned_to_id === undefined) {
      setUpdateError("Change the status or assignee before saving.");
      return;
    }

    setIsUpdating(true);
    setUpdateError(null);
    try {
      const updated = await updateReport(report.id, payload, token);
      onUpdated(updated);
      setNote("");
    } catch (err) {
      setUpdateError(err instanceof Error ? err.message : "Update failed");
    } finally {
      setIsUpdating(false);
    }
  }

  return (
    <>
      <h2 style={{ marginTop: 0 }}>Report #{report.id}</h2>
      <p>
        <strong>{CATEGORY_LABELS[report.category]}</strong>
      </p>
      <p>{report.description}</p>
      <p style={{ fontSize: "0.85rem", opacity: 0.8 }}>
        {report.latitude.toFixed(5)}, {report.longitude.toFixed(5)}
      </p>

      {report.photos.length > 0 && (
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          {report.photos.map((photo) => (
            <img
              key={photo.id}
              src={reportPhotoUrl(report.id, photo.id)}
              alt=""
              style={{ width: 90, height: 90, objectFit: "cover", borderRadius: 4 }}
            />
          ))}
        </div>
      )}

      <h3>Status history</h3>
      {report.status_history.length === 0 ? (
        <p style={{ opacity: 0.7 }}>No status changes yet.</p>
      ) : (
        <ul style={{ paddingLeft: "1.1rem", margin: 0 }}>
          {report.status_history.map((entry) => (
            <li key={entry.id} style={{ marginBottom: "0.4rem" }}>
              <strong>{entry.status}</strong> — {new Date(entry.changed_at).toLocaleString()}
              {entry.note && <> — &ldquo;{entry.note}&rdquo;</>}
            </li>
          ))}
        </ul>
      )}

      <form
        onSubmit={handleUpdate}
        style={{ display: "flex", flexDirection: "column", gap: "0.75rem", marginTop: "1rem" }}
      >
        <label>
          Status
          <br />
          <select
            value={statusDraft}
            onChange={(event) => setStatusDraft(event.target.value as ReportStatus)}
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>

        <label>
          Assigned to
          <br />
          {staff.length > 0 ? (
            <select
              value={assigneeId}
              onChange={(event) => setAssigneeId(event.target.value)}
              style={{ width: "100%" }}
            >
              <option value="">Unassigned</option>
              {staff.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.email}
                  {member.id === currentUserId ? " (me)" : ""}
                </option>
              ))}
            </select>
          ) : (
            // Falls back to a plain ID input if the staff directory couldn't
            // be loaded, so triage still works without it.
            <input
              type="number"
              value={assigneeId}
              onChange={(event) => setAssigneeId(event.target.value)}
              style={{ width: "100%" }}
            />
          )}
        </label>
        {currentUserId !== null && (
          <button type="button" onClick={() => setAssigneeId(String(currentUserId))}>
            Assign to me
          </button>
        )}

        <label>
          Note (optional, recorded with a status change)
          <br />
          <textarea
            value={note}
            onChange={(event) => setNote(event.target.value)}
            rows={2}
            style={{ width: "100%" }}
          />
        </label>

        {updateError && (
          <p role="alert" style={{ color: "crimson" }}>
            {updateError}
          </p>
        )}

        <button type="submit" disabled={isUpdating}>
          {isUpdating ? "Saving…" : "Save changes"}
        </button>
      </form>
    </>
  );
}

export default function OrganisationDashboardPage() {
  const { user, token } = useAuth();

  const [reports, setReports] = useState<Report[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const [statusFilter, setStatusFilter] = useState<ReportStatus | "">("");
  const [categoryFilter, setCategoryFilter] = useState<ReportCategory | "">("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [stats, setStats] = useState<ReportStats | null>(null);
  const [statsRefreshKey, setStatsRefreshKey] = useState(0);
  const [staff, setStaff] = useState<User[]>([]);

  const [hasMore, setHasMore] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const selectedReport = reports.find((report) => report.id === selectedId) ?? null;

  function buildFilters(): ListReportsFilters {
    const filters: ListReportsFilters = {};
    if (statusFilter) filters.status = statusFilter;
    if (categoryFilter) filters.category = categoryFilter;
    if (dateFrom) filters.createdAfter = rangeStart(dateFrom);
    if (dateTo) filters.createdBefore = rangeEnd(dateTo);
    if (debouncedSearch) filters.search = debouncedSearch;
    return filters;
  }

  function loadMore() {
    setIsLoadingMore(true);
    listReports({ ...buildFilters(), offset: reports.length, limit: PAGE_SIZE })
      .then((data) => {
        setReports((prev) => [...prev, ...data]);
        setHasMore(data.length === PAGE_SIZE);
      })
      .catch((err: unknown) => {
        setLoadError(err instanceof Error ? err.message : "Failed to load more reports");
      })
      .finally(() => {
        setIsLoadingMore(false);
      });
  }

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    listStaff(token).then(
      (data) => {
        if (!cancelled) setStaff(data);
      },
      () => {
        // The assignment dropdown falls back to a plain ID input (see
        // ReportDetailPanel) when this list is empty, so a failure here
        // degrades gracefully rather than blocking the page.
      },
    );
    return () => {
      cancelled = true;
    };
  }, [token]);

  useEffect(() => {
    const timeout = setTimeout(() => setDebouncedSearch(searchInput.trim()), 300);
    return () => clearTimeout(timeout);
  }, [searchInput]);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    getReportStats(token).then(
      (data) => {
        if (!cancelled) setStats(data);
      },
      () => {
        // Summary cards are a nice-to-have; a failure here shouldn't block
        // the list/map/detail panel, so it's silently skipped.
      },
    );
    return () => {
      cancelled = true;
    };
  }, [token, statsRefreshKey]);

  useEffect(() => {
    let cancelled = false;
    // isLoading starts true (see useState above); a filter change just
    // swaps the list once the new fetch resolves, same as the stats and
    // staff-directory effects above, rather than flashing the spinner again.
    listReports({ ...buildFilters(), limit: PAGE_SIZE })
      .then((data) => {
        if (!cancelled) {
          setReports(data);
          setHasMore(data.length === PAGE_SIZE);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setLoadError(err instanceof Error ? err.message : "Failed to load reports");
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
    // buildFilters() reads statusFilter/categoryFilter/dateFrom/dateTo/
    // debouncedSearch directly - those are this effect's real dependencies.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, categoryFilter, dateFrom, dateTo, debouncedSearch]);

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <section style={{ padding: "1rem 1.5rem", borderBottom: "1px solid #333" }}>
        <h1 style={{ margin: "0 0 0.75rem" }}>Organisation dashboard</h1>

        {stats && (
          <div
            style={{
              display: "flex",
              gap: "0.5rem",
              flexWrap: "wrap",
              marginBottom: "0.75rem",
            }}
          >
            <span
              style={{
                padding: "0.25rem 0.6rem",
                borderRadius: 999,
                border: "1px solid #444",
                fontWeight: 600,
              }}
            >
              Total: {stats.total}
            </span>
            {STATUS_OPTIONS.map((option) => (
              <span
                key={option}
                style={{
                  padding: "0.25rem 0.6rem",
                  borderRadius: 999,
                  border: "1px solid #333",
                  opacity: stats.by_status[option] > 0 ? 1 : 0.5,
                }}
              >
                {option}: {stats.by_status[option]}
              </span>
            ))}
            <span
              style={{
                padding: "0.25rem 0.6rem",
                borderRadius: 999,
                border: "1px solid #333",
                opacity: stats.avg_resolution_hours !== null ? 1 : 0.5,
              }}
            >
              Avg. time to resolve:{" "}
              {stats.avg_resolution_hours !== null
                ? formatHours(stats.avg_resolution_hours)
                : "n/a"}
            </span>
          </div>
        )}

        <div style={{ display: "flex", gap: "1.25rem", flexWrap: "wrap" }}>
          <label>
            Status
            <br />
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value as ReportStatus | "")}
            >
              <option value="">All</option>
              {STATUS_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <label>
            Category
            <br />
            <select
              value={categoryFilter}
              onChange={(event) =>
                setCategoryFilter(event.target.value as ReportCategory | "")
              }
            >
              <option value="">All</option>
              {CATEGORY_OPTIONS.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>

          <label>
            From
            <br />
            <input
              type="date"
              value={dateFrom}
              onChange={(event) => setDateFrom(event.target.value)}
            />
          </label>

          <label>
            To
            <br />
            <input
              type="date"
              value={dateTo}
              onChange={(event) => setDateTo(event.target.value)}
            />
          </label>

          <label>
            Search description
            <br />
            <input
              type="search"
              value={searchInput}
              placeholder="e.g. ramp, lift, library"
              onChange={(event) => setSearchInput(event.target.value)}
              style={{ width: 220 }}
            />
          </label>

          <label style={{ alignSelf: "flex-end" }}>
            <br />
            <button
              type="button"
              disabled={reports.length === 0}
              onClick={() =>
                downloadCsv(
                  `accessable-reports-${new Date().toISOString().slice(0, 10)}.csv`,
                  reportsToCsv(reports),
                )
              }
            >
              Export CSV ({reports.length})
            </button>
          </label>
        </div>
      </section>

      <div style={{ flex: 1, display: "flex", minHeight: 0 }}>
        <div style={{ width: 300, overflowY: "auto", borderRight: "1px solid #333" }}>
          {isLoading && <p style={{ padding: "1rem" }}>Loading…</p>}
          {loadError && (
            <p role="alert" style={{ padding: "1rem", color: "crimson" }}>
              {loadError}
            </p>
          )}
          {!isLoading && reports.length === 0 && (
            <p style={{ padding: "1rem" }}>No reports match these filters.</p>
          )}
          <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {reports.map((report) => (
              <li key={report.id}>
                <button
                  type="button"
                  onClick={() => setSelectedId(report.id)}
                  style={{
                    display: "block",
                    width: "100%",
                    textAlign: "left",
                    padding: "0.75rem 1rem",
                    border: "none",
                    borderBottom: "1px solid #333",
                    background: report.id === selectedId ? "#1e293b" : "transparent",
                    color: "inherit",
                    cursor: "pointer",
                  }}
                >
                  <strong>{CATEGORY_LABELS[report.category]}</strong>
                  <br />
                  <span style={{ fontSize: "0.85rem", opacity: 0.8 }}>
                    #{report.id} · {report.status} ·{" "}
                    {new Date(report.created_at).toLocaleDateString()}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {hasMore && (
            <button
              type="button"
              onClick={loadMore}
              disabled={isLoadingMore}
              style={{ width: "100%", padding: "0.6rem", margin: "0.5rem 0" }}
            >
              {isLoadingMore ? "Loading…" : "Load more"}
            </button>
          )}
        </div>

        <div style={{ flex: 1, minHeight: 0 }}>
          <AccessibilityMap
            reports={reports}
            onSelectReport={(report) => setSelectedId(report.id)}
          />
        </div>

        <div
          style={{
            width: 340,
            overflowY: "auto",
            borderLeft: "1px solid #333",
            padding: "1rem",
          }}
        >
          {!selectedReport && <p>Select a report to view details.</p>}

          {selectedReport && (
            <ReportDetailPanel
              key={selectedReport.id}
              report={selectedReport}
              token={token}
              currentUserId={user?.id ?? null}
              staff={staff}
              onUpdated={(updated) => {
                setReports((prev) =>
                  prev.map((report) => (report.id === updated.id ? updated : report)),
                );
                setStatsRefreshKey((key) => key + 1);
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
