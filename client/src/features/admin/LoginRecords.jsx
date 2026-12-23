import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "../../api/client.js";
import Icon from "../../components/Icon.jsx";
import Badge from "../../components/ui/Badge.jsx";
import Spinner from "../../components/ui/Spinner.jsx";
import { toast } from "../../ui/feedback.js";

const PAGE_SIZE = 25;

const RESULT_LABELS = {
  success: "Signed in",
  wrong_password: "Wrong password",
  unknown_email: "Unknown email",
  suspended: "Suspended"
};

const RESULT_TONES = {
  success: "completed",
  wrong_password: "pending",
  unknown_email: "gold",
  suspended: "suspended"
};

const RESULT_FILTERS = [
  { value: "all", label: "All results" },
  { value: "success", label: "Signed in" },
  { value: "wrong_password", label: "Wrong password" },
  { value: "unknown_email", label: "Unknown email" },
  { value: "suspended", label: "Suspended" }
];

function dateTime(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function deviceLabel(userAgent) {
  if (!userAgent) return "—";
  const ua = String(userAgent);
  const browser = /Edg\//.test(ua)
    ? "Edge"
    : /OPR\//.test(ua)
      ? "Opera"
      : /Chrome\//.test(ua)
        ? "Chrome"
        : /Firefox\//.test(ua)
          ? "Firefox"
          : /Safari\//.test(ua)
            ? "Safari"
            : /node-superagent|axios|curl|postman|insomnia/i.test(ua)
              ? "API client"
              : "Other";
  const os = /Windows/.test(ua)
    ? "Windows"
    : /Android/.test(ua)
      ? "Android"
      : /iPhone|iPad|iPod/.test(ua)
        ? "iOS"
        : /Mac OS X|Macintosh/.test(ua)
          ? "macOS"
          : /Linux/.test(ua)
            ? "Linux"
            : "";
  return os ? `${browser} · ${os}` : browser;
}

function downloadCsv(csv) {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `login-records-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export default function LoginRecords() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(0);
  const [exporting, setExporting] = useState(false);

  const { data, isLoading, isFetching, error, refetch } = useQuery({
    queryKey: ["admin-logins", search, status, page],
    queryFn: () =>
      api.adminLogins({ q: search, status, limit: PAGE_SIZE, offset: page * PAGE_SIZE }),
    placeholderData: (previous) => previous,
    refetchOnWindowFocus: false
  });

  function applySearch(event) {
    event.preventDefault();
    setSearch(searchInput.trim());
    setPage(0);
  }

  function changeStatus(value) {
    setStatus(value);
    setPage(0);
  }

  function clearFilters() {
    setSearchInput("");
    setSearch("");
    setStatus("all");
    setPage(0);
  }

  async function exportCsv() {
    setExporting(true);
    try {
      const csv = await api.adminLoginsCsv({ q: search, status });
      downloadCsv(csv);
      toast("Login records exported to CSV.");
    } catch (ex) {
      toast(ex.message, "error");
    } finally {
      setExporting(false);
    }
  }

  if (isLoading) {
    return (
      <div className="card">
        <Spinner label="Loading login records…" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="notice warn">
        <Icon name="alert" />
        <div>
          <b>Could not load login records.</b>{" "}
          {error ? error.message : "Please refresh and try again."}
        </div>
      </div>
    );
  }

  const { records, total, summary } = data;
  const offset = page * PAGE_SIZE;
  const failed = summary.wrongPassword + summary.unknownEmail + summary.suspended;

  return (
    <>
      <div className="mini-stats" style={{ marginBottom: 18 }}>
        <div className="mini">
          <div className="k">Login attempts</div>
          <div className="v" id="lrStatTotal">{summary.total}</div>
        </div>
        <div className="mini">
          <div className="k">Successful</div>
          <div className="v" id="lrStatSuccess" style={{ color: "var(--brand)" }}>{summary.success}</div>
        </div>
        <div className="mini">
          <div className="k">Failed attempts</div>
          <div className="v" id="lrStatFailed">{failed}</div>
        </div>
        <div className="mini">
          <div className="k">Unique emails</div>
          <div className="v" id="lrStatUnique">{summary.uniqueEmails}</div>
        </div>
      </div>

      <div className="card flat" style={{ padding: 0, overflow: "hidden" }}>
        <div className="card-title" style={{ padding: "20px 22px 14px", marginBottom: 0 }}>
          <div>
            <h3>Login records</h3>
            <div className="sub">
              Every sign-in attempt, including the email entered — kept so you can search or export it later
            </div>
          </div>
        </div>

        <form className="login-records-toolbar" id="loginRecordsForm" onSubmit={applySearch}>
          <div className="field search">
            <label htmlFor="loginSearch">Search</label>
            <input
              id="loginSearch"
              className="input"
              type="search"
              placeholder="Email, name or IP address"
              maxLength={120}
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
            />
          </div>
          <div className="field select-field">
            <label htmlFor="loginStatus">Result</label>
            <select
              id="loginStatus"
              className="select"
              value={status}
              onChange={(event) => changeStatus(event.target.value)}
            >
              {RESULT_FILTERS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <button className="btn btn-primary" type="submit" id="loginSearchBtn">
            Search
          </button>
          <button className="btn btn-ghost" type="button" id="loginClearBtn" onClick={clearFilters}>
            Clear
          </button>
          <button
            className="btn btn-ghost"
            type="button"
            id="loginRefreshBtn"
            onClick={() => refetch()}
            disabled={isFetching}
          >
            {isFetching ? "Refreshing…" : "Refresh"}
          </button>
          <button
            className="btn btn-ghost"
            type="button"
            id="loginExportBtn"
            onClick={exportCsv}
            disabled={exporting || total === 0}
          >
            {exporting ? "Exporting…" : "Export CSV"}
          </button>
        </form>

        <div className="table-wrap" style={{ border: 0, borderRadius: 0, borderTop: "1px solid var(--line)" }}>
          <table className="table login-records-table">
            <thead>
              <tr>
                <th>Email entered</th>
                <th>Account</th>
                <th>Result</th>
                <th>IP address</th>
                <th>Device</th>
                <th className="right">Date &amp; time</th>
              </tr>
            </thead>
            <tbody id="loginRecordsBody">
              {records.length ? (
                records.map((record) => (
                  <tr key={record.id}>
                    <td>
                      <b>{record.email}</b>
                    </td>
                    <td>
                      {record.name ? (
                        <>
                          {record.name}
                          <div className="sub">
                            {record.userId ? "Registered account" : "Account"}
                          </div>
                        </>
                      ) : (
                        <span className="muted">Not registered</span>
                      )}
                    </td>
                    <td>
                      <Badge tone={RESULT_TONES[record.status] || "info"}>
                        {RESULT_LABELS[record.status] || record.status}
                      </Badge>
                    </td>
                    <td className="mono nowrap">{record.ip || "—"}</td>
                    <td title={record.userAgent || ""}>{deviceLabel(record.userAgent)}</td>
                    <td className="right muted nowrap">{dateTime(record.createdAt)}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6">
                    <div className="empty">
                      {summary.total === 0
                        ? "No sign-in attempts recorded yet. They appear here as soon as anyone tries to sign in."
                        : "No login records match these filters."}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="login-records-footer">
          <span className="muted small" id="loginRecordsRange">
            {total === 0 ? "No records" : `Showing ${offset + 1}–${offset + records.length} of ${total}`}
          </span>
          <div style={{ display: "flex", gap: 8 }}>
            <button
              className="btn btn-ghost btn-sm"
              type="button"
              id="loginPrevBtn"
              onClick={() => setPage((current) => Math.max(0, current - 1))}
              disabled={page === 0 || isFetching}
            >
              Previous
            </button>
            <button
              className="btn btn-ghost btn-sm"
              type="button"
              id="loginNextBtn"
              onClick={() => setPage((current) => current + 1)}
              disabled={offset + records.length >= total || isFetching}
            >
              Next
            </button>
          </div>
        </div>
      </div>

      <p className="help" style={{ marginTop: 12 }}>
        Passwords are never stored in login records. Email delivery and sessions stay in the backend;
        use Export CSV to take the filtered records elsewhere.
      </p>
    </>
  );
}
