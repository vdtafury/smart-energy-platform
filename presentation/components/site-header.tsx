import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Brand } from "./brand";

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="shell site-header__inner">
        <Brand />
        <nav className="site-nav" aria-label="Primary navigation">
          <Link href="/platform">Core platform</Link>
          <Link href="/data-warehouse">Data Warehouse</Link>
          <Link href="/software-engineering">Software Engineering</Link>
        </nav>
        <Link className="header-cta" href="/platform">
          <span>Enter platform</span>
          <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </header>
  );
}
