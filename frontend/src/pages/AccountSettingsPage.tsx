import type { FormEvent } from "react";
import { useState } from "react";

import { changePassword } from "../lib/api";
import { useAuth } from "../lib/AuthContext";

export default function AccountSettingsPage() {
  const { user, token } = useAuth();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSuccess(false);

    if (!token) return;
    if (newPassword !== confirmPassword) {
      setError("New password and confirmation don't match.");
      return;
    }

    setIsSubmitting(true);
    try {
      await changePassword(token, currentPassword, newPassword);
      setSuccess(true);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to change password");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div style={{ padding: "1.5rem", maxWidth: 420, margin: "0 auto" }}>
      <h1>Account settings</h1>
      {user && <p style={{ color: "#777" }}>{user.email}</p>}

      <h2 style={{ fontSize: "1.1rem" }}>Change password</h2>
      <form onSubmit={handleSubmit} style={{ display: "grid", gap: "0.75rem" }}>
        <label>
          Current password
          <br />
          <input
            type="password"
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
            required
            style={{ width: "100%" }}
          />
        </label>

        <label>
          New password
          <br />
          <input
            type="password"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            required
            minLength={8}
            maxLength={128}
            style={{ width: "100%" }}
          />
        </label>

        <label>
          Confirm new password
          <br />
          <input
            type="password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            required
            minLength={8}
            maxLength={128}
            style={{ width: "100%" }}
          />
        </label>

        {error && <p style={{ color: "crimson", margin: 0 }}>{error}</p>}
        {success && (
          <p style={{ color: "seagreen", margin: 0 }}>Password changed successfully.</p>
        )}

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Changing…" : "Change password"}
        </button>
      </form>
    </div>
  );
}
