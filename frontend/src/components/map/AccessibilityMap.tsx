import { Map as MapLibreMap, Marker, NavigationControl, Popup } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useRef, useState } from "react";

import { CATEGORY_LABELS, listReports, type Report } from "../../lib/api";

// Free, no-API-key demo style. A production deployment should point this at a
// tile provider the project has an account with (see VITE_MAP_TILE_API_KEY in
// .env.example).
const DEMO_STYLE_URL = "https://demotiles.maplibre.org/style.json";

const DEFAULT_CENTER: [number, number] = [-6.2603, 53.3498]; // Dublin, as a placeholder
const DEFAULT_ZOOM = 11;

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function popupHtml(report: Report): string {
  // MapLibre's popup is always a white box regardless of the page's color
  // scheme, so text color is set explicitly here — otherwise a dark-mode
  // page (see index.css's `color-scheme: light dark`) renders white text on
  // that white background, making the popup unreadable.
  return `
    <div style="color: #1f2937;">
      <strong>${escapeHtml(CATEGORY_LABELS[report.category])}</strong>
      <p style="margin: 0.25rem 0 0;">${escapeHtml(report.description)}</p>
      <p style="margin: 0.25rem 0 0; opacity: 0.7;">Status: ${escapeHtml(report.status)}</p>
    </div>
  `;
}

/** Renders the interactive accessibility-report map, with a marker for every
 * report returned by GET /reports. There is no clustering or filtering yet
 * (see docs/roadmap.md, Phase 3/4) — every report in the list is plotted. */
export default function AccessibilityMap() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markersRef = useRef<Marker[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const map = new MapLibreMap({
      container: containerRef.current,
      style: DEMO_STYLE_URL,
      center: DEFAULT_CENTER,
      zoom: DEFAULT_ZOOM,
    });
    map.addControl(new NavigationControl(), "top-right");
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    listReports()
      .then((data) => {
        if (!cancelled) setReports(data);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setLoadError(err instanceof Error ? err.message : "Failed to load reports");
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current = reports.map((report) =>
      new Marker()
        .setLngLat([report.longitude, report.latitude])
        .setPopup(new Popup({ offset: 24 }).setHTML(popupHtml(report)))
        .addTo(map),
    );

    return () => {
      markersRef.current.forEach((marker) => marker.remove());
      markersRef.current = [];
    };
  }, [reports]);

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <div
        ref={containerRef}
        data-testid="accessibility-map"
        style={{ width: "100%", height: "100%" }}
      />
      {loadError && (
        <div
          role="alert"
          style={{
            position: "absolute",
            top: 8,
            left: 8,
            background: "#fee2e2",
            color: "#991b1b",
            padding: "0.5rem 0.75rem",
            borderRadius: 6,
            fontSize: "0.85rem",
          }}
        >
          Couldn&apos;t load reports: {loadError}
        </div>
      )}
    </div>
  );
}
