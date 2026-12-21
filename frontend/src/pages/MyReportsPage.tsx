import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { useAuth } from "../lib/AuthContext";
import type { Report } from "../lib/api";
import { CATEGORY_LABELS, listReports } from "../lib/api";

const STATUS_LABELS: Record<Report["status"], string> = {
  submitted: "Submitted",
  triaged: "Triaged",
  assigned: "Assigned",
  in_progress: "In progress",
  resolved: "Resolved",
  rejected: "Rejected",
};

export default function MyReportsPage() {
  const { token } = useAuth();
  const [reports, setReports] = useState<Report[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    // isLoading starts true (see useState above) so this effect's first run
    // needs no synchronous setState; a later re-run (e.g. a different user
    // signs in) just swaps the list once the new fetch resolves.
    listReports({ mine: true }, token)
      .then((data) => {
        if (!cancelled) setReports(data);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setLoadError(err instanceof Error ? err.message : "Failed to load your reports");
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [token]);

  return (
    <div style={{ padding: "1.5rem", maxWidth: 720, margin: "0 auto" }}>
      <h1>My reports</h1>
      <p style={{ color: "#555" }}>
        Accessibility barrier reports you&apos;ve submitted while signed in. Want to add
        another? <Link to="/report">Report a barrier</Link>.
      </p>

      {isLoading && <p>Loading…</p>}
      {loadError && <p style={{ color: "crimson" }}>{loadError}</p>}

      {!isLoading && !loadError && reports.length === 0 && (
        <p>You haven&apos;t submitted any reports while signed in yet.</p>
      )}

      {reports.length > 0 && (
        <ul style={{ listStyle: "none", padding: 0 }}>
          {reports.map((report) => (
            <li
              key={report.id}
              style={{
                border: "1px solid #ddd",
                borderRadius: 6,
                padding: "0.75rem 1rem",
                marginBottom: "0.75rem",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <strong>{CATEGORY_LABELS[report.category]}</strong>
                <span>{STATUS_LABELS[report.status]}</span>
              </div>
              <p style={{ margin: "0.5rem 0" }}>{report.description}</p>
              <small style={{ color: "#777" }}>
                #{report.id} · submitted {new Date(report.created_at).toLocaleDateString()}
              </small>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
