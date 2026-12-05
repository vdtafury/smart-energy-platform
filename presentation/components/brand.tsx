import Link from "next/link";

/**
 * Wattline identity.
 * The mark is one continuous measurement: a steady baseline that carries a
 * single mint pulse. It is drawn flat (no gradient) so it stays identical in
 * print, favicon, and dark deck chrome.
 */
export function WattlineMark({ className = "brand-mark", title }: { className?: string; title?: string }) {
  return (
    <svg className={className} viewBox="0 0 40 40" role={title ? "img" : undefined} aria-hidden={title ? undefined : "true"} focusable="false">
      {title ? <title>{title}</title> : null}
      <rect width="40" height="40" rx="11" fill="#0a6e5a" />
      <path d="M9.5 20h6M24.5 20h6" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
      <path d="M15.5 20 18 13.5 22 26.5 24.5 20" fill="none" stroke="#a9efd6" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Brand() {
  return (
    <Link className="brand" href="/" aria-label="Wattline — Smart Energy Platform home">
      <span className="brand__mark"><WattlineMark /></span>
      <span className="brand__type">
        <strong>wattline</strong>
        <span>Smart Energy Platform</span>
      </span>
    </Link>
  );
}
