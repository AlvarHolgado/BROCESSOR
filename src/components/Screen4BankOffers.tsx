/**
 * SCREEN 4 of the wizard: direct bank pathways only (bonified vs.
 * non-bonified). Each card shows TIN/TAE, LTV, quota, DSTI risk, a
 * non-viability warning with the max viable bank offer when applicable, and
 * the unified initial-contribution breakdown for that path. Text comes from
 * the active language's Dictionary (see /i18n) via useLanguage().
 *
 * Phones: the two cards become two tabs (sticky under the wizard header)
 * with a one-line "what the bonuses save" strip above them, and each card
 * leads with the monthly payment, a 2x2 grid of key figures and the savings
 * split — the detail folds into disclosures (see MobileOfferParts.tsx).
 */

import { useRef, useState, type CSSProperties } from 'react';
import type { MortgagePathResult, SimulatorOutput } from '../engine/simulate';
import type { SimulatorInput } from '../types/simulator';
import { COLORS } from '../styles/theme';
import { useLanguage } from '../i18n/LanguageContext';
import { useIsMobile } from '../hooks/useMediaQuery';
import { BankViabilityBanner, PathMetricsGrid, usePathLabels, VariableRateDetail } from './OfferCardParts';
import { InitialContributionCard } from './InitialContributionCard';
import { BankDifferenceStrip, KeyFigure, MobileMetricsGrid, ShortfallBanner } from './MobileOfferParts';
import { Disclosure } from './Disclosure';

export interface Screen4BankOffersProps {
  input: SimulatorInput;
  output: SimulatorOutput;
}

const introStyle: CSSProperties = {
  color: COLORS.textSecondary,
  fontSize: '0.95rem',
  margin: '0 0 1.5rem 0',
};

// min(320px, 100%) keeps a single column from overflowing narrow (<352px content) screens.
const bankGroupGridStyle: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(min(320px, 100%), 1fr))',
  gap: '1.25rem',
};

const pathCardStyle: CSSProperties = {
  border: `1px solid ${COLORS.border}33`,
  borderRadius: '0.9rem',
  padding: '1.25rem 1.4rem',
  backgroundColor: COLORS.surface,
  display: 'flex',
  flexDirection: 'column',
  gap: '0.9rem',
};

const mobilePathCardStyle: CSSProperties = {
  ...pathCardStyle,
  borderRadius: '1rem',
  padding: '1rem',
  gap: '1rem',
};

const pathTitleStyle: CSSProperties = {
  margin: 0,
  fontSize: '1.15rem',
  color: COLORS.textPrimary,
};

const noDataStyle: CSSProperties = {
  color: COLORS.textSecondary,
  fontSize: '0.9rem',
};

const stickyTabsStyle: CSSProperties = {
  position: 'sticky',
  top: 'var(--wizard-header-h, 0px)',
  zIndex: 2,
  margin: '0 -1rem',
  padding: '0.6rem 1rem 0.75rem',
  backgroundColor: COLORS.background,
};

const tabListStyle: CSSProperties = {
  display: 'flex',
  gap: '4px',
  padding: '4px',
  borderRadius: '999px',
  backgroundColor: COLORS.surface,
  border: `1px solid ${COLORS.border}59`,
};

function tabStyle(selected: boolean): CSSProperties {
  return {
    flex: 1,
    minHeight: '44px',
    border: 'none',
    borderRadius: '999px',
    backgroundColor: selected ? COLORS.brand.mustard : 'transparent',
    color: selected ? COLORS.brand.navyTrim : COLORS.textSecondary,
    fontSize: '0.95rem',
    fontWeight: selected ? 700 : 600,
    cursor: 'pointer',
  };
}

function BankPathCard({
  path,
  siblingPath,
  input,
  taxBreakdown,
}: {
  path: MortgagePathResult;
  /** The other bank channel, so a VARIABLE bonified card can contrast its differential against the non-bonified one. */
  siblingPath?: MortgagePathResult;
  input: SimulatorInput;
  taxBreakdown: SimulatorOutput['taxBreakdown'];
}) {
  const { t } = useLanguage();
  const pathLabels = usePathLabels();

  return (
    <div style={pathCardStyle}>
      <h3 style={pathTitleStyle}>{pathLabels[path.channel]}</h3>

      {path.rate.dataAvailable && path.rate.tin !== null ? (
        <>
          <PathMetricsGrid path={path} />
          {input.mortgageType === 'VARIABLE' && (
            <VariableRateDetail path={path} siblingPath={siblingPath} numberOfHolders={input.numberOfHolders} />
          )}
          <BankViabilityBanner path={path} />
          <InitialContributionCard
            input={input}
            path={path}
            taxBreakdown={taxBreakdown}
          />
        </>
      ) : (
        <p role="alert" style={noDataStyle}>
          {t.screen4.noMarketData}
        </p>
      )}
    </div>
  );
}

/** Phone version of a bank card: key figure first, then the grid, warnings, savings split and folded detail. */
function MobileBankPathCard({
  path,
  siblingPath,
  input,
  taxBreakdown,
  panelId,
  tabId,
}: {
  path: MortgagePathResult;
  siblingPath: MortgagePathResult;
  input: SimulatorInput;
  taxBreakdown: SimulatorOutput['taxBreakdown'];
  panelId: string;
  tabId: string;
}) {
  const { t } = useLanguage();
  const pathLabels = usePathLabels();
  // Only the bonified card contrasts its differential with the non-bonified one (same as desktop).
  const variableSibling = path.channel === 'BANK_BONIFIED' ? siblingPath : undefined;

  return (
    <section id={panelId} role="tabpanel" aria-labelledby={tabId} style={mobilePathCardStyle}>
      <h3 style={{ ...pathTitleStyle, fontSize: '1.2rem' }}>{pathLabels[path.channel]}</h3>

      {path.rate.dataAvailable && path.rate.tin !== null ? (
        <>
          <KeyFigure path={path} />
          <MobileMetricsGrid path={path} />
          <ShortfallBanner path={path} />
          <BankViabilityBanner path={path} />
          <InitialContributionCard input={input} path={path} taxBreakdown={taxBreakdown} />
          {input.mortgageType === 'VARIABLE' && (
            <Disclosure summary={t.mobile.variableToggle}>
              <VariableRateDetail path={path} siblingPath={variableSibling} numberOfHolders={input.numberOfHolders} />
            </Disclosure>
          )}
        </>
      ) : (
        <p role="alert" style={noDataStyle}>
          {t.screen4.noMarketData}
        </p>
      )}
    </section>
  );
}

type BankChannel = 'BANK_BONIFIED' | 'BANK_NON_BONIFIED';

export function Screen4BankOffers({ input, output }: Screen4BankOffersProps) {
  const { t } = useLanguage();
  const isMobile = useIsMobile();
  const [selectedChannel, setSelectedChannel] = useState<BankChannel>('BANK_BONIFIED');
  const stickyTabsRef = useRef<HTMLDivElement | null>(null);
  const introText = t.screen4.intro(input.numberOfHolders);

  if (isMobile) {
    const channels: BankChannel[] = ['BANK_BONIFIED', 'BANK_NON_BONIFIED'];
    const selected = selectedChannel === 'BANK_BONIFIED' ? output.bankBonified : output.bankNonBonified;
    const sibling = selectedChannel === 'BANK_BONIFIED' ? output.bankNonBonified : output.bankBonified;
    // Switching tab while scrolled deep into a card: bring the new card's top (its monthly payment) back under the tabs.
    const selectChannel = (channel: BankChannel) => {
      setSelectedChannel(channel);
      const tabs = stickyTabsRef.current;
      const panel = document.getElementById('bank-tab-panel');
      if (tabs && panel) {
        const overlap = tabs.getBoundingClientRect().bottom - panel.getBoundingClientRect().top;
        if (overlap > 0) {
          window.scrollBy({ top: -overlap - 8 });
        }
      }
    };

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
        <p style={{ ...introStyle, margin: 0, fontSize: '0.92rem', lineHeight: 1.45 }}>{introText}</p>
        <div ref={stickyTabsRef} style={stickyTabsStyle}>
          <div role="tablist" aria-label={t.mobile.bankTabsAria} style={tabListStyle}>
            {channels.map((channel) => {
              const isSelected = channel === selectedChannel;
              return (
                <button
                  key={channel}
                  id={`bank-tab-${channel}`}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-controls="bank-tab-panel"
                  tabIndex={isSelected ? 0 : -1}
                  style={tabStyle(isSelected)}
                  onClick={() => selectChannel(channel)}
                  onKeyDown={(event) => {
                    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
                      const next = channel === 'BANK_BONIFIED' ? 'BANK_NON_BONIFIED' : 'BANK_BONIFIED';
                      selectChannel(next);
                      document.getElementById(`bank-tab-${next}`)?.focus();
                    }
                  }}
                >
                  {t.mobile.bankTabLabels[channel]}
                </button>
              );
            })}
          </div>
        </div>
        <BankDifferenceStrip bonified={output.bankBonified} nonBonified={output.bankNonBonified} />
        <MobileBankPathCard
          key={selected.channel}
          path={selected}
          siblingPath={sibling}
          input={input}
          taxBreakdown={output.taxBreakdown}
          panelId="bank-tab-panel"
          tabId={`bank-tab-${selected.channel}`}
        />
      </div>
    );
  }

  return (
    <div>
      <p style={introStyle}>{introText}</p>
      <div style={bankGroupGridStyle}>
        <BankPathCard
          path={output.bankBonified}
          siblingPath={output.bankNonBonified}
          input={input}
          taxBreakdown={output.taxBreakdown}
        />
        <BankPathCard
          path={output.bankNonBonified}
          input={input}
          taxBreakdown={output.taxBreakdown}
        />
      </div>
    </div>
  );
}
