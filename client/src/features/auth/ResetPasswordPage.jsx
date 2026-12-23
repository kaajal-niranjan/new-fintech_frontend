import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../../api/client.js";
import { toast } from "../../ui/feedback.js";

export default function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  async function onSubmit(event) {
    event.preventDefault();
    setError("");
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("The two passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      await api.resetPassword({ token, password });
      setDone(true);
      toast("Password updated. Sign in with your new password.");
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <main className="auth-wrap">
      <aside className="auth-side">
        <div>
          <Link className="brand" to="/">
            <span className="brand-mark">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M4 17 10 7l4 6 2-3 4 7" /></svg>
            </span>
            <span>New Fintech Brand</span>
            <small>DEMO</small>
          </Link>
          <h2>
            Choose a new
            <br />
            password.
          </h2>
          <p>
            Pick something at least 8 characters long that you do not use on other sites. Once saved,
            every existing session on this account is signed out and this link stops working.
          </p>
          <div className="auth-quote">
            "One link, one use, thirty minutes — and the old password stops working immediately."
          </div>
        </div>
        <div className="small muted">Demo build · passwords are hashed with scrypt on the server</div>
      </aside>

      <section className="auth-main">
        <div className="auth-card card card-pad-lg">
          {!token ? (
            <div id="resetMissingToken">
              <h2 style={{ fontSize: "1.5rem", marginBottom: 4 }}>This link is incomplete</h2>
              <p className="muted small" style={{ marginBottom: 18 }}>
                The reset link is missing its token. Open the link from your email again, or request a
                fresh one.
              </p>
              <Link className="btn btn-primary" to="/forgot-password">
                Request a new link
              </Link>
            </div>
          ) : done ? (
            <div id="resetDone">
              <h2 style={{ fontSize: "1.5rem", marginBottom: 4 }}>Password updated</h2>
              <p className="muted small" style={{ marginBottom: 18 }}>
                Your password has been changed and all previous sessions were signed out. Sign in with
                your new password to continue.
              </p>
              <Link className="btn btn-primary" to="/login">
                Go to sign in
              </Link>
            </div>
          ) : (
            <form id="formReset" noValidate onSubmit={onSubmit}>
              <h2 style={{ fontSize: "1.5rem", marginBottom: 4 }}>Set a new password</h2>
              <p className="muted small" style={{ marginBottom: 22 }}>
                Choose a password with at least 8 characters.
              </p>

              <div className="field">
                <label htmlFor="resetPassword">New password</label>
                <input
                  id="resetPassword"
                  className="input"
                  type="password"
                  placeholder="8+ characters"
                  autoComplete="new-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="resetConfirm">Confirm new password</label>
                <input
                  id="resetConfirm"
                  className="input"
                  type="password"
                  placeholder="Repeat your password"
                  autoComplete="new-password"
                  required
                  value={confirm}
                  onChange={(event) => setConfirm(event.target.value)}
                />
              </div>
              <div className="error-text" id="resetError">{error}</div>
              <button
                className="btn btn-primary btn-block"
                type="submit"
                id="resetBtn"
                style={{ marginTop: 10 }}
                disabled={busy}
              >
                {busy ? "Saving…" : "Update password"}
              </button>
              <p className="help" style={{ marginTop: 14, textAlign: "center" }}>
                Link expired?{" "}
                <Link className="link" to="/forgot-password">
                  Request a new one
                </Link>
              </p>
            </form>
          )}
        </div>
      </section>
    </main>
  );
}
