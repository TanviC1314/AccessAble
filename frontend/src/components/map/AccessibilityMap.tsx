import { Map as MapLibreMap, NavigationControl } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useRef } from "react";

// Free, no-API-key demo style. A production deployment should point this at a
// tile provider the project has an account with (see VITE_MAP_TILE_API_KEY in
// .env.example).
const DEMO_STYLE_URL = "https://demotiles.maplibre.org/style.json";

const DEFAULT_CENTER: [number, number] = [-6.2603, 53.3498]; // Dublin, as a placeholder
const DEFAULT_ZOOM = 11;

/**
 * Renders the interactive accessibility-report map.
 *
 * This currently only renders an empty base map: it has no backend-sourced
 * report markers, clustering, or filtering yet. Those will be added once the
 * backend's report-listing endpoint exists (see docs/roadmap.md, Phase 2/3).
 */
export default function AccessibilityMap() {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const map = new MapLibreMap({
      container: containerRef.current,
      style: DEMO_STYLE_URL,
      center: DEFAULT_CENTER,
      zoom: DEFAULT_ZOOM,
    });
    map.addControl(new NavigationControl(), "top-right");

    return () => map.remove();
  }, []);

  return (
    <div
      ref={containerRef}
      data-testid="accessibility-map"
      style={{ width: "100%", height: "100%" }}
    />
  );
}
