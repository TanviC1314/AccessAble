import { Map as MapLibreMap, Marker, NavigationControl } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useRef } from "react";

const DEMO_STYLE_URL = "https://demotiles.maplibre.org/style.json";
const DEFAULT_CENTER: [number, number] = [-6.2603, 53.3498]; // Dublin, as a placeholder
const DEFAULT_ZOOM = 11;

export interface LatLng {
  latitude: number;
  longitude: number;
}

interface LocationPickerProps {
  value: LatLng | null;
  onChange: (location: LatLng) => void;
}

/** A small MapLibre map that lets the user click to drop a pin, used by the
 * report submission form to set a barrier's location. */
export default function LocationPicker({ value, onChange }: LocationPickerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markerRef = useRef<Marker | null>(null);
  const onChangeRef = useRef(onChange);
  const initialValueRef = useRef(value);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    if (!containerRef.current) return;

    const initialValue = initialValueRef.current;
    const map = new MapLibreMap({
      container: containerRef.current,
      style: DEMO_STYLE_URL,
      center: initialValue
        ? [initialValue.longitude, initialValue.latitude]
        : DEFAULT_CENTER,
      zoom: DEFAULT_ZOOM,
    });
    map.addControl(new NavigationControl(), "top-right");
    map.on("click", (event) => {
      onChangeRef.current({
        latitude: event.lngLat.lat,
        longitude: event.lngLat.lng,
      });
    });
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
    // Only ever constructed once; `value` updates are handled by the effect
    // below so the map isn't torn down and rebuilt on every pin placement.
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!value) {
      markerRef.current?.remove();
      markerRef.current = null;
      return;
    }

    if (markerRef.current) {
      markerRef.current.setLngLat([value.longitude, value.latitude]);
    } else {
      markerRef.current = new Marker()
        .setLngLat([value.longitude, value.latitude])
        .addTo(map);
    }
  }, [value]);

  return (
    <div
      ref={containerRef}
      data-testid="location-picker"
      style={{ width: "100%", height: 320, borderRadius: 8, overflow: "hidden" }}
    />
  );
}
