import { Activity, Database, ScanLine } from "lucide-react";

export function HeroInstrument() {
  return (
    <div className="instrument" aria-label="Conceptual path from an energy signal to an analytical decision">
      <div className="instrument__topline">
        <span className="instrument__label">
          <ScanLine size={14} aria-hidden="true" />
          Multi-source telemetry
        </span>
        <span className="instrument__mode">STREAM → NORMALIZE</span>
      </div>

      <div className="instrument__canvas" aria-hidden="true">
        <svg viewBox="0 0 560 560" role="img">
          <defs>
            <radialGradient id="coreGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#9cf6cf" stopOpacity="0.2" />
              <stop offset="65%" stopColor="#9cf6cf" stopOpacity="0.035" />
              <stop offset="100%" stopColor="#9cf6cf" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="signalStroke" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#9cf6cf" stopOpacity="0.08" />
              <stop offset="48%" stopColor="#9cf6cf" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#d7c49a" stopOpacity="0.18" />
            </linearGradient>
            <filter id="softGlow" x="-100%" y="-100%" width="300%" height="300%">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <circle cx="280" cy="280" r="240" fill="url(#coreGlow)" />
          <circle className="instrument__orbit instrument__orbit--outer" cx="280" cy="280" r="205" />
          <circle className="instrument__orbit instrument__orbit--middle" cx="280" cy="280" r="151" />
          <circle className="instrument__orbit instrument__orbit--inner" cx="280" cy="280" r="91" />

          <path className="instrument__axis" d="M55 280H505M280 55V505" />
          <path
            className="instrument__wave instrument__wave--ghost"
            d="M50 302 C82 302 84 302 104 302 L123 302 L141 250 L161 344 L183 283 L207 302 L244 302 L265 262 L286 323 L307 279 L329 302 L365 302 L388 236 L411 337 L433 287 L455 302 L510 302"
          />
          <path
            className="instrument__wave instrument__wave--active"
            pathLength="1"
            d="M50 302 C82 302 84 302 104 302 L123 302 L141 250 L161 344 L183 283 L207 302 L244 302 L265 262 L286 323 L307 279 L329 302 L365 302 L388 236 L411 337 L433 287 L455 302 L510 302"
          />

          <g className="instrument__satellite instrument__satellite--one">
            <circle cx="280" cy="75" r="6" />
            <circle cx="280" cy="75" r="13" />
          </g>
          <g className="instrument__satellite instrument__satellite--two">
            <circle cx="431" cy="280" r="5" />
          </g>
          <g className="instrument__satellite instrument__satellite--three">
            <circle cx="190" cy="412" r="5" />
          </g>

          <circle className="instrument__core-ring" cx="280" cy="280" r="67" />
          <circle className="instrument__core" cx="280" cy="280" r="52" />
          <text className="instrument__core-overline" x="280" y="265" textAnchor="middle">ENERGY</text>
          <text className="instrument__core-value" x="280" y="294" textAnchor="middle">kWh</text>
          <text className="instrument__core-caption" x="280" y="316" textAnchor="middle">UTC · VERIFIED GRAIN</text>
        </svg>

        <div className="instrument__floating-tag instrument__floating-tag--input">
          <Activity size={14} />
          <span>01 / SIGNAL</span>
        </div>
        <div className="instrument__floating-tag instrument__floating-tag--output">
          <Database size={14} />
          <span>05 / INSIGHT</span>
        </div>
      </div>

      <div className="instrument__footer">
        <span><i className="status-dot" /> One canonical reading model</span>
        <span>Accelerated 15-minute intervals</span>
      </div>
    </div>
  );
}
