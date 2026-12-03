import { Zap } from "lucide-react";
import Link from "next/link";

export function Brand() {
  return (
    <Link className="brand" href="/" aria-label="Smart Energy Platform home">
      <span className="brand__mark" aria-hidden="true">
        <Zap size={18} strokeWidth={1.8} />
      </span>
      <span className="brand__type">
        <strong>Smart Energy</strong>
        <span>One system · three experiences</span>
      </span>
    </Link>
  );
}
