"use client";

import { Cloud, CloudOff, LoaderCircle, LogOut, PlugZap, X } from "lucide-react";
import { type FormEvent, useState } from "react";
import { usePlatform } from "./platform-provider";

export function LiveConnectionControls() {
  const {
    mode,
    connectionState,
    liveUser,
    liveError,
    connectLive,
    disconnectLive,
  } = usePlatform();
  const [open, setOpen] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    const connected = await connectLive(username, password);
    setSubmitting(false);
    setPassword("");
    if (connected) {
      setOpen(false);
      setUsername("");
    }
  };

  if (mode === "LIVE" && liveUser) {
    return (
      <div className="live-session-control">
        <span className={`live-connection-badge${connectionState === "CONNECTED" || connectionState === "POLLING" ? " is-connected" : ""}`}>
          <Cloud size={14} aria-hidden="true" />
          {connectionState === "CONNECTED" ? "LIVE API · SSE" : connectionState === "POLLING" ? "LIVE API · POLLING" : connectionState.replaceAll("_", " ")}
        </span>
        <button type="button" className="live-disconnect" onClick={() => void disconnectLive()} title="Disconnect live API and return to simulation">
          <LogOut size={14} aria-hidden="true" /><span>Disconnect</span>
        </button>
      </div>
    );
  }

  return (
    <>
      <button className="live-connect-button" type="button" onClick={() => setOpen(true)}>
        <PlugZap size={14} aria-hidden="true" />Connect live API
      </button>
      {open && (
        <div className="live-login-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget && !submitting) setOpen(false);
        }}>
          <section className="live-login-dialog" role="dialog" aria-modal="true" aria-labelledby="live-login-title">
            <button className="live-login-close" type="button" onClick={() => setOpen(false)} disabled={submitting} aria-label="Close live connection dialog">
              <X size={18} />
            </button>
            <span className="live-login-icon"><Cloud size={23} aria-hidden="true" /></span>
            <p className="platform-eyebrow">REAL OPERATIONAL CONNECTION</p>
            <h2 id="live-login-title">Connect to Spring Boot</h2>
            <p>Authenticate against the operational API. Live mode reads PostgreSQL, opens an authorized SSE feed, and persists alert transitions.</p>
            <form onSubmit={submit}>
              <label>Username
                <input
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  autoComplete="username"
                  autoFocus
                  required
                  maxLength={80}
                  disabled={submitting}
                />
              </label>
              <label>Password
                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                  required
                  maxLength={200}
                  disabled={submitting}
                />
              </label>
              {liveError && <p className="live-login-error" role="alert"><CloudOff size={15} />{liveError}</p>}
              <button className="platform-button platform-button--primary" type="submit" disabled={submitting}>
                {submitting ? <LoaderCircle className="spin" size={16} /> : <PlugZap size={16} />}
                {submitting ? "Verifying API & database…" : "Authenticate & load live workspace"}
              </button>
            </form>
            <small>Credentials are verified by Spring Security and kept only in an encrypted HttpOnly session cookie. Simulation remains available if the API is offline.</small>
          </section>
        </div>
      )}
    </>
  );
}
