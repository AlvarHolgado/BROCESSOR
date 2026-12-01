/**
 * Collapsible section built on the native <details>/<summary> pair, so it is
 * keyboard- and screen-reader-accessible with no extra state or ARIA wiring.
 * Used by the phone layout to fold secondary detail (contribution
 * breakdown, variable-rate conditions, broker structure, pricing
 * differential) under a one-line header, keeping each offer card's key
 * figures on the first screen. The chevron rotation and the hidden native
 * marker live in global.css (.disclosure / .disclosure-chevron).
 */

import type { CSSProperties, ReactNode } from 'react';
import { COLORS } from '../styles/theme';

export interface DisclosureProps {
  summary: ReactNode;
  /** Optional value shown at the right of the header (e.g. the total it expands into). */
  aside?: ReactNode;
  defaultOpen?: boolean;
  children: ReactNode;
}

const detailsStyle: CSSProperties = {
  border: `1px solid ${COLORS.border}4d`,
  borderRadius: '0.75rem',
  padding: '0 0.9rem',
};

const summaryStyle: CSSProperties = {
  minHeight: '48px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '0.75rem',
  fontSize: '0.95rem',
  fontWeight: 600,
  color: COLORS.textPrimary,
  cursor: 'pointer',
};

const asideStyle: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '0.5rem',
  color: COLORS.brand.mustard,
  fontWeight: 700,
  whiteSpace: 'nowrap',
};

const bodyStyle: CSSProperties = {
  padding: '0.1rem 0 0.9rem',
};

export function Disclosure({ summary, aside, defaultOpen = false, children }: DisclosureProps) {
  return (
    <details className="disclosure" style={detailsStyle} open={defaultOpen}>
      <summary style={summaryStyle}>
        <span>{summary}</span>
        <span style={asideStyle}>
          {aside}
          <svg
            className="disclosure-chevron"
            aria-hidden="true"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke={COLORS.brand.mustard}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
        </span>
      </summary>
      <div style={bodyStyle}>{children}</div>
    </details>
  );
}
