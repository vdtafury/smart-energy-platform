import type { ReactNode } from "react";

type RevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
};

/** Content stays immediately readable; the prop API remains compatible with existing pages. */
export function Reveal({ children, className }: RevealProps) {
  return <div className={className}>{children}</div>;
}
