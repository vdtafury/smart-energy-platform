import type { LucideIcon } from "lucide-react";
import { Info } from "lucide-react";
import type { ReactNode } from "react";

export function PlatformPageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description: string;
  actions?: ReactNode;
}) {
  return (
    <div className="platform-page-header">
      <div>
        <p className="platform-eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="platform-page-description">{description}</p>
      </div>
      {actions && <div className="platform-page-actions">{actions}</div>}
    </div>
  );
}

export function DemoNotice({ children }: { children: ReactNode }) {
  return (
    <div className="demo-notice">
      <Info size={15} aria-hidden="true" />
      <p>{children}</p>
    </div>
  );
}

export function StatusPill({ status }: { status: string }) {
  const className = status.toLowerCase().replaceAll("_", "-");
  return <span className={`status-pill status-pill--${className}`}>{status.replaceAll("_", " ")}</span>;
}

export function MetricCard({
  label,
  value,
  unit,
  detail,
  icon: Icon,
  tone = "default",
}: {
  label: string;
  value: string;
  unit?: string;
  detail: string;
  icon: LucideIcon;
  tone?: "default" | "mint" | "warning";
}) {
  return (
    <article className={`platform-metric platform-metric--${tone}`}>
      <div className="platform-metric__topline">
        <span>{label}</span>
        <Icon size={18} strokeWidth={1.5} aria-hidden="true" />
      </div>
      <p className="platform-metric__value">{value}{unit && <small>{unit}</small>}</p>
      <p className="platform-metric__detail">{detail}</p>
    </article>
  );
}

export function Panel({
  title,
  eyebrow,
  action,
  children,
  className = "",
}: {
  title: string;
  eyebrow?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`platform-panel ${className}`}>
      <div className="platform-panel__header">
        <div>
          {eyebrow && <p className="platform-eyebrow">{eyebrow}</p>}
          <h2>{title}</h2>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}
