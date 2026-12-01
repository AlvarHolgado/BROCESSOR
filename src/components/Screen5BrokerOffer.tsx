/**
 * SCREEN 5 of the wizard: the negotiated broker pathway, always shown
 * regardless of whether the direct bank options were viable. Its strategy
 * adapts to the client (see engine/brokerStrategy.ts): maximum financing
 * when the operation is tight for a direct bank, lowest cost when it is
 * viable — the strategy card explains which one applies and why. Styled
 * with the signature mustard "highlight band" accent to visually distinguish
 * it as the negotiated alternative.
 * Text comes from the active language's Dictionary (see /i18n).
 *
 * Phones: a three-column comparison of all options opens the screen (so the
 * broker card is read against the two bank ones without going back), then
 * the broker card leads with the payment, key figures and savings split,
 * with the structure and pricing differential folded into disclosures.
 */

import type { CSSProperties } from 'react';
import type { SimulatorOutput } from '../engine/simulate';
import type { SimulatorInput } from '../types/simulator';
import { COLORS } from '../styles/theme';
import { useLanguage } from '../i18n/LanguageContext';
import { useIsMobile } from '../hooks/useMediaQuery';
import { BrokerStrategyCard, PathMetricsGrid, PricingDifferentialCard, usePathLabels } from './OfferCardParts';
import { InitialContributionCard } from './InitialContributionCard';
import { ChannelComparisonTable, KeyFigure, MobileMetricsGrid, ShortfallBanner } from './MobileOfferParts';
import { Disclosure } from './Disclosure';

export interface Screen5BrokerOfferProps {
  input: SimulatorInput;
  output: SimulatorOutput;
}

const introStyle: CSSProperties = {
  color: COLORS.textSecondary,
  fontSize: '0.95rem',
  margin: '0 0 1.5rem 0',
};

const pathCardStyle: CSSProperties = {
  border: `1px solid ${COLORS.border}33`,
  borderBottom: `4px solid ${COLORS.brand.mustard}`,
  borderRadius: '0.9rem',
  padding: '1.5rem 1.6rem',
  backgroundColor: COLORS.surface,
  display: 'flex',
  flexDirection: 'column',
  gap: '1rem',
};

const mobilePathCardStyle: CSSProperties = {
  ...pathCardStyle,
  borderRadius: '1rem',
  padding: '1rem',
};

const pathTitleStyle: CSSProperties = {
  margin: 0,
  fontSize: '1.25rem',
  color: COLORS.textPrimary,
};

const noDataStyle: CSSProperties = {
  color: COLORS.textSecondary,
  fontSize: '0.9rem',
};

export function Screen5BrokerOffer({ input, output }: Screen5BrokerOfferProps) {
  const { t } = useLanguage();
  const isMobile = useIsMobile();
  const pathLabels = usePathLabels();
  const path = output.broker;

  const introText = t.screen5.intro(input.numberOfHolders);
  const hasRate = path.rate.dataAvailable && path.rate.tin !== null;

  if (isMobile) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
        <p style={{ ...introStyle, margin: 0, fontSize: '0.92rem', lineHeight: 1.45 }}>{introText}</p>
        <ChannelComparisonTable output={output} />
        <section style={mobilePathCardStyle}>
          <h3 style={pathTitleStyle}>{pathLabels[path.channel]}</h3>
          {hasRate ? (
            <>
              <BrokerStrategyCard output={output} collapsible />
              <KeyFigure path={path} />
              <MobileMetricsGrid path={path} />
              <ShortfallBanner path={path} />
              <InitialContributionCard input={input} path={path} taxBreakdown={output.taxBreakdown} />
              <Disclosure summary={t.offerCard.differential.title}>
                <PricingDifferentialCard differential={output.pricingDifferential} embedded />
              </Disclosure>
            </>
          ) : (
            <p role="alert" style={noDataStyle}>
              {t.screen5.noMarketData}
            </p>
          )}
        </section>
      </div>
    );
  }

  return (
    <div>
      <p style={introStyle}>{introText}</p>
      <div style={pathCardStyle}>
        <h3 style={pathTitleStyle}>{pathLabels[path.channel]}</h3>

        {hasRate ? (
          <>
            <BrokerStrategyCard output={output} />
            <PathMetricsGrid path={path} />
            <InitialContributionCard
              input={input}
              path={path}
              taxBreakdown={output.taxBreakdown}
            />
            <PricingDifferentialCard differential={output.pricingDifferential} />
          </>
        ) : (
          <p role="alert" style={noDataStyle}>
            {t.screen5.noMarketData}
          </p>
        )}
      </div>
    </div>
  );
}
