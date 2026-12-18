import type { FormEvent } from "react";
import { useState } from "react";

import LocationPicker, { type LatLng } from "../components/map/LocationPicker";
import type { ReportCategory } from "../lib/api";
import { CATEGORY_LABELS, createReport, uploadReportPhoto } from "../lib/api";

const CATEGORY_OPTIONS = Object.entries(CATEGORY_LABELS) as [
  ReportCategory,
  string,
][];
const ACCEPTED_PHOTO_TYPES = "image/jpeg,image/png,image/webp";

type SubmitState = "idle" | "submitting" | "success" | "error";

export default function SubmitReportPage() {
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<ReportCategory>("other");
  const [location, setLocation] = useState<LatLng | null>(null);
  const [photo, setPhoto] = useState<File | null>(null);
  const [state, setState] = useState<SubmitState>("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!location) {
      setError("Click the map below to set the barrier's location.");
      return;
    }

    setState("submitting");
    setError(null);
    try {
      const report = await createReport({ description, category, ...location });
      if (photo) {
        await uploadReportPhoto(report.id, photo);
      }
      setState("success");
    } catch (err) {
      setState("error");
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  function reportAnother() {
    setDescription("");
    setCategory("other");
    setLocation(null);
    setPhoto(null);
    setError(null);
    setState("idle");
  }

  if (state === "success") {
    return (
      <section style={{ padding: "2rem", maxWidth: 480 }}>
        <h1>Thanks for the report</h1>
        <p>It&apos;s now visible on the map.</p>
        <button type="button" onClick={reportAnother}>
          Report another barrier
        </button>
      </section>
    );
  }

  return (
    <section style={{ padding: "2rem", maxWidth: 480 }}>
      <h1>Report an accessibility barrier</h1>
      <form
        onSubmit={handleSubmit}
        style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
      >
        <label>
          Category
          <br />
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value as ReportCategory)}
          >
            {CATEGORY_OPTIONS.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>

        <label>
          Description
          <br />
          <textarea
            required
            minLength={1}
            maxLength={2000}
            rows={4}
            style={{ width: "100%" }}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </label>

        <div>
          <p>
            Click the map to set the location
            {location
              ? ` — ${location.latitude.toFixed(5)}, ${location.longitude.toFixed(5)}`
              : ""}
          </p>
          <LocationPicker value={location} onChange={setLocation} />
        </div>

        <label>
          Photo (optional)
          <br />
          <input
            type="file"
            accept={ACCEPTED_PHOTO_TYPES}
            onChange={(event) => setPhoto(event.target.files?.[0] ?? null)}
          />
        </label>

        {error && <p style={{ color: "crimson" }}>{error}</p>}

        <button type="submit" disabled={state === "submitting"}>
          {state === "submitting" ? "Submitting…" : "Submit report"}
        </button>
      </form>
    </section>
  );
}
