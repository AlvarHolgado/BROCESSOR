/**
 * SCREEN 6 of the wizard: full amortization schedule for a chosen path
 * (bank-bonified / bank-non-bonified / broker), with the monthly
 * principal-vs-interest-vs-remaining-balance breakdown, plus that path's
 * temporal DSTI risk summary. Text comes from the active language's
 * Dictionary (see /i18n) via useLanguage().
 *
 * Phones: the three channel buttons become one compact segmented control
 * (short labels, 44px targets) so the selector never wraps onto two lines.
 */

import type { CSSProperties } from 'react';
import type { MortgagePathResult, SimulatorOutput } from '../engine/simulate';
import { COLORS } from '../styles/theme';
import { useLanguage } from '../i18n/LanguageContext';
import { useIsMobile } from '../hooks/useMediaQuery';
import { AmortizationChart } from './AmortizationChart';
import { AmortizationTable } from './AmortizationTable';
import { usePathLabels } from './OfferCardParts';
import { TemporalRiskSummary } from './TemporalRiskSummary';

export interface Screen6AmortizationProps {
  output: SimulatorOutput;
  numberOfHolders: number;
  selectedChannel: MortgagePathResult['channel'];
  onSelectChannel: (channel: MortgagePathResult['channel']) => void;
}

const introStyle: CSSProperties = {
  color: COLORS.textSecondary,
  fontSize: '0.95rem',
  margin: '0 0 1.25rem 0',
};

const toggleGroupStyle: CSSProperties = {
  display: 'flex',
  gap: '0.6rem',
  flexWrap: 'wrap',
  marginBottom: '1.5rem',
};

// Visual treatment (glossy gradient / translucent outline, gold border/glow)
// comes from the shared .btn-pill (active)/.btn-pill-outline (inactive)
// classes in global.css — see toggleButtonClassName below.
const toggleButtonStyle: CSSProperties = {
  padding: '0.55rem 1.1rem',
  fontWeight: 700,
};

function toggleButtonClassName(active: boolean): string {
  return active ? 'btn-pill' : 'btn-pill-outline';
}

const segmentedGroupStyle: CSSProperties = {
  display: 'flex',
  gap: '4px',
  padding: '4px',
  marginBottom: '1.25rem',
  borderRadius: '999px',
  backgroundColor: COLORS.surface,
  border: `1px solid ${COLORS.border}59`,
};

function segmentStyle(active: boolean): CSSProperties {
  return {
    flex: 1,
    minWidth: 0,
    minHeight: '44px',
    padding: '0 0.4rem',
    border: 'none',
    borderRadius: '999px',
    backgroundColor: active ? COLORS.brand.mustard : 'transparent',
    color: active ? COLORS.brand.navyTrim : COLORS.textSecondary,
    fontSize: '0.88rem',
    fontWeight: active ? 700 : 600,
    lineHeight: 1.2,
    cursor: 'pointer',
  };
}

const noteStyle: CSSProperties = {
  color: COLORS.textSecondary,
  fontSize: '0.85rem',
  margin: 0,
};

export function Screen6Amortization({ output, numberOfHolders, selectedChannel, onSelectChannel }: Screen6AmortizationProps) {
  const { t } = useLanguage();
  const isMobile = useIsMobile();
  const pathLabels = usePathLabels();
  const paths: MortgagePathResult[] = [output.bankBonified, output.bankNonBonified, output.broker];
  const selectedPath = paths.find((path) => path.channel === selectedChannel) ?? paths[0];

  const introText = t.screen6.intro(numberOfHolders);

  return (
    <div>
      <p style={isMobile ? { ...introStyle, fontSize: '0.92rem', lineHeight: 1.45, marginBottom: '1rem' } : introStyle}>{introText}</p>

      {isMobile ? (
        <div role="group" aria-label={t.screen6.selectorAriaLabel} style={segmentedGroupStyle}>
          {paths.map((path) => (
            <button
              key={path.channel}
              type="button"
              aria-pressed={path.channel === selectedChannel}
              aria-label={pathLabels[path.channel]}
              style={segmentStyle(path.channel === selectedChannel)}
              onClick={() => onSelectChannel(path.channel)}
            >
              {t.mobile.bankTabLabels[path.channel]}
            </button>
          ))}
        </div>
      ) : (
      <div role="group" aria-label={t.screen6.selectorAriaLabel} style={toggleGroupStyle}>
        {paths.map((path) => (
          <button
            key={path.channel}
            type="button"
            className={toggleButtonClassName(path.channel === selectedChannel)}
            style={toggleButtonStyle}
            onClick={() => onSelectChannel(path.channel)}
          >
            {pathLabels[path.channel]}
          </button>
        ))}
      </div>
      )}

      {selectedPath.monthlyQuota !== null && selectedPath.riskAssessment ? (
        <>
          <TemporalRiskSummary assessment={selectedPath.riskAssessment} />
          <AmortizationChart schedule={selectedPath.amortizationSchedule} />
          <AmortizationTable schedule={selectedPath.amortizationSchedule} />
        </>
      ) : (
        <p role="alert" style={noteStyle}>
          {t.screen6.noAmortizationData}
        </p>
      )}
    </div>
  );
}
