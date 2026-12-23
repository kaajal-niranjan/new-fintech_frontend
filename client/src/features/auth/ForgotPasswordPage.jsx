import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { api } from "../../api/client.js";
import { toast } from "../../ui/feedback.js";

export default function ForgotPasswordPage() {
  const location = useLocation();
  const prefill = typeof location.state?.email === "string" ? location.state.email : "";

  const [email, setEmail] = useState(prefill);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  async function onSubmit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const data = await api.forgotPassword({ email });
      setResult(data);
      toast("If that email is registered, a reset link is on its way.");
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
            Forgot your
            <br />
            password?
          </h2>
          <p>
            Enter the email address on your account. We will email you a one-time link to choose a
            new password. The link expires in 30 minutes and only works once.
          </p>
          <div className="auth-quote">
            "Your balance, ledger and plan are safe — resetting a password only signs you back in."
          </div>
        </div>
        <div className="small muted">Demo build · reset emails are simulated unless email delivery is configured</div>
      </aside>

      <section className="auth-main">
        <div className="auth-card card card-pad-lg">
          {result ? (
            <div id="forgotSent">
              <h2 style={{ fontSize: "1.5rem", marginBottom: 4 }}>Check your inbox</h2>
              <p className="muted small" style={{ marginBottom: 18 }}>
                If an account exists for <strong>{email}</strong>, we sent a password reset link to it.
                It expires in {result.expiresInMinutes || 30} minutes.
              </p>
              <div className="notice info" style={{ marginBottom: 16 }}>
                Didn&apos;t get it? Check spam or promotions, make sure the address is spelled correctly,
                and try again.
              </div>
              {result.devResetUrl ? (
                <div className="notice warn" id="devResetNotice" style={{ marginBottom: 16 }}>
                  <div>
                    <b>Development mode:</b> no email server is configured, so no email was actually sent.
                    Use this preview link instead.
                    <div style={{ marginTop: 10 }}>
                      <a className="btn btn-ghost btn-sm" href={result.devResetUrl} id="devResetLink">
                        Open reset link
                      </a>
                    </div>
                  </div>
                </div>
              ) : null}
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <Link className="btn btn-primary" to="/login">
                  Back to sign in
                </Link>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setResult(null)}
                >
                  Use a different email
                </button>
              </div>
            </div>
          ) : (
            <form id="formForgot" noValidate onSubmit={onSubmit}>
              <h2 style={{ fontSize: "1.5rem", marginBottom: 4 }}>Reset your password</h2>
              <p className="muted small" style={{ marginBottom: 22 }}>
                We will email you a secure link to choose a new password.
              </p>

              <div className="field">
                <label htmlFor="forgotEmail">Email address</label>
                <input
                  id="forgotEmail"
                  className="input"
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              </div>
              <div className="error-text" id="forgotError">{error}</div>
              <button
                className="btn btn-primary btn-block"
                type="submit"
                id="forgotBtn"
                style={{ marginTop: 10 }}
                disabled={busy}
              >
                {busy ? "Sending link…" : "Send reset link"}
              </button>
              <p className="help" style={{ marginTop: 14, textAlign: "center" }}>
                Remembered it?{" "}
                <Link className="link" to="/login">
                  Back to sign in
                </Link>
              </p>
            </form>
          )}
        </div>
      </section>
    </main>
  );
}
