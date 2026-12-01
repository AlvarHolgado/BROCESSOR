/**
 * Phone-only presentational pieces for the offer screens (Screen 4 bank,
 * Screen 5 broker). They re-arrange the SAME engine output the desktop
 * tiles show — nothing is recomputed except plain differences between two
 * already-computed figures (the bonified-vs-non-bonified strip):
 *   - KeyFigure: the monthly payment as the hero number + DSTI risk badge
 *   - MobileMetricsGrid: loan/LTV, TIN/TAE, total cost and upfront
 *     contribution in a 2x2 grid that fits a 360px screen
 *   - SavingsSplitBar: how savings are spent — costs first, then the down
 *     payment, with any shortfall striped (engine/contributionBreakdown.ts)
 *   - BankDifferenceStrip: what the bonuses save, above Screen 4's tabs
 *   - ChannelComparisonTable: the three options side by side (Screen 5)
 * Text comes from the active language's Dictionary via useLanguage().
 */

import type { CSSProperties } from 'react';
import type { MortgagePathResult, SimulatorOutput } from '../engine/simulate';
import { COLORS, FONTS } from '../styles/theme';
import { useLanguage } from '../i18n/LanguageContext';
import { RiskBadge } from './RiskBadge';
import { tileLabelStyle } from './OfferCardParts';

const keyFigureRowStyle: CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'flex-end',
  flexWrap: 'wrap',
  gap: '0.5rem 0.75rem',
};

const keyFigureValueStyle: CSSProperties = {
  fontFamily: FONTS.serif,
  fontWeight: 700,
  fontSize: '2.6rem',
  lineHeight: 1,
  color: COLORS.brand.mustard,
};

const perMonthStyle: CSSProperties = {
  fontSize: '0.95rem',
  color: COLORS.textSecondary,
  marginLeft: '0.25rem',
};

/** The monthly payment as the dominant figure of an offer card, with its short-term DSTI risk badge. */
export function KeyFigure({ path }: { path: MortgagePathResult }) {
  const { t, formatters } = useLanguage();
  return (
    <div style={keyFigureRowStyle}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
        <span style={tileLabelStyle}>{t.offerCard.monthlyQuotaLabel}</span>
        <span>
          <strong style={keyFigureValueStyle}>
            {path.monthlyQuota !== null ? formatters.currency0.format(path.monthlyQuota) : t.offerCard.notAvailable}
          </strong>
          {path.monthlyQuota !== null && <span style={perMonthStyle}>{t.mobile.perMonthSuffix}</span>}
        </span>
      </div>
      {path.riskAssessment && <RiskBadge dstiRatio={path.riskAssessment.immediate.dstiRatio} />}
    </div>
  );
}

const gridStyle: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: '0.5rem',
};

const tileStyle: CSSProperties = {
  border: `1px solid ${COLORS.border}4d`,
  borderRadius: '0.75rem',
  padding: '0.65rem 0.75rem',
  display: 'flex',
  flexDirection: 'column',
  gap: '0.2rem',
  minWidth: 0,
};

const tileValueStyle: CSSProperties = {
  fontSize: '1.08rem',
  fontWeight: 700,
  color: COLORS.textPrimary,
  overflowWrap: 'anywhere',
};

const tileNoteStyle: CSSProperties = {
  fontSize: '0.78rem',
  color: COLORS.textSecondary,
};

function Tile({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div style={tileStyle}>
      <span style={tileLabelStyle}>{label}</span>
      <strong style={tileValueStyle}>{value}</strong>
      {note && <span style={tileNoteStyle}>{note}</span>}
    </div>
  );
}

/** Loan + LTV, TIN/TAE, total cost of credit and upfront contribution, two per row. */
export function MobileMetricsGrid({ path }: { path: MortgagePathResult }) {
  const { t, formatters } = useLanguage();
  const ltvLabel = `${formatters.percent2.format(path.actualLtvPercentage)}%${path.ltv.wasCapped ? t.offerCard.ltvCapped : ''}`;
  const tin = path.rate.dataAvailable && path.rate.tin !== null ? `${formatters.percent2.format(path.rate.tin)}%` : t.offerCard.notAvailable;
  const tae = path.effectiveAnnualRate !== null ? t.mobile.tinTaeNote(`${formatters.percent2.format(path.effectiveAnnualRate)}%`) : undefined;

  return (
    <div style={gridStyle}>
      <Tile label={t.offerCard.loanAmountLabel} value={formatters.currency0.format(path.loanPrincipal)} note={t.mobile.loanTileNote(ltvLabel)} />
      <Tile label={t.offerCard.tinTaeLabel} value={tin} note={tae} />
      <Tile
        label={t.offerCard.totalCostLabel}
        value={path.costOfCredit ? formatters.currency0.format(path.costOfCredit.totalCostOfCredit) : '—'}
      />
      <Tile
        label={t.mobile.contributionTileLabel}
        value={formatters.currency0.format(path.contributionBreakdown.total)}
        note={t.mobile.contributionTileNote}
      />
    </div>
  );
}

const savingsHeaderStyle: CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'baseline',
  gap: '0.75rem',
  flexWrap: 'wrap',
};

const barStyle: CSSProperties = {
  display: 'flex',
  height: '14px',
  borderRadius: '7px',
  overflow: 'hidden',
  gap: '2px',
  backgroundColor: `${COLORS.border}33`,
};

const legendRowStyle: CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: '0.75rem',
  fontSize: '0.9rem',
  color: COLORS.textPrimary,
};

const swatchStyle = (color: string, striped = false): CSSProperties => ({
  width: '10px',
  height: '10px',
  flex: 'none',
  borderRadius: '3px',
  backgroundColor: striped ? 'transparent' : color,
  border: striped ? `1.5px solid ${color}` : 'none',
  boxSizing: 'border-box',
});

const shortfallStripe = `repeating-linear-gradient(135deg, ${COLORS.warningOnDark} 0 3px, transparent 3px 7px)`;

function LegendRow({ swatch, label, value, tone }: { swatch?: CSSProperties; label: string; value: string; tone?: 'warning' | 'positive' | 'muted' }) {
  const color =
    tone === 'warning' ? COLORS.warningTextOnDark : tone === 'positive' ? COLORS.brand.mustard : tone === 'muted' ? COLORS.textSecondary : COLORS.textPrimary;
  return (
    <div style={{ ...legendRowStyle, color }}>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', minWidth: 0 }}>
        {swatch ? <span style={swatch} aria-hidden="true" /> : <span style={{ width: '10px', flex: 'none' }} aria-hidden="true" />}
        {label}
      </span>
      <strong style={{ whiteSpace: 'nowrap' }}>{value}</strong>
    </div>
  );
}

/**
 * Where the client's savings go for ONE offer — taxes/formalization first,
 * then the down payment — as a stacked bar plus legend. Figures are the
 * engine's own whole-euro breakdown, identical to the PDF and desktop card.
 */
export function SavingsSplitBar({ path }: { path: MortgagePathResult }) {
  const { t, formatters } = useLanguage();
  const b = path.contributionBreakdown;
  const s = t.savingsAllocation;
  const money = (value: number) => formatters.currency0.format(value);
  const hasAnySegment = b.savingsToCosts + b.savingsToDownPayment + b.savingsShortfall > 0;

  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }} aria-label={s.title}>
      <div style={savingsHeaderStyle}>
        <h4 style={{ margin: 0, fontSize: '1rem', color: COLORS.textPrimary }}>{s.title}</h4>
        <span style={{ fontSize: '0.8rem', color: COLORS.textSecondary }}>{t.mobile.savingsAvailable(money(b.availableSavings))}</span>
      </div>

      {hasAnySegment && (
        <div role="img" aria-label={t.mobile.savingsBarAria(money(b.savingsToCosts), money(b.savingsToDownPayment), money(b.savingsShortfall))} style={barStyle}>
          {b.savingsToCosts > 0 && <div style={{ flex: b.savingsToCosts, backgroundColor: COLORS.border }} />}
          {b.savingsToDownPayment > 0 && <div style={{ flex: b.savingsToDownPayment, backgroundColor: COLORS.brand.mustard }} />}
          {b.savingsShortfall > 0 && (
            <div style={{ flex: b.savingsShortfall, backgroundImage: shortfallStripe, boxShadow: `inset 0 0 0 1px ${COLORS.warningOnDark}`, borderRadius: '0 7px 7px 0' }} />
          )}
        </div>
      )}

      <LegendRow swatch={swatchStyle(COLORS.border)} label={t.mobile.savingsStepCosts} value={money(b.savingsToCosts)} />
      <LegendRow swatch={swatchStyle(COLORS.brand.mustard)} label={t.mobile.savingsStepDownPayment} value={money(b.savingsToDownPayment)} />
      {b.savingsShortfall > 0 && (
        <LegendRow swatch={swatchStyle(COLORS.warningOnDark, true)} label={s.shortfallLabel} value={money(b.savingsShortfall)} tone="warning" />
      )}
      {b.savingsSurplus > 0 && <LegendRow label={s.surplusLabel} value={money(b.savingsSurplus)} tone="positive" />}
      <LegendRow
        label={s.loanLabel}
        value={`${money(path.loanPrincipal)} (${formatters.percent2.format(path.actualLtvPercentage)}%)`}
        tone="muted"
      />
    </section>
  );
}

const shortfallBannerStyle: CSSProperties = {
  display: 'flex',
  gap: '0.6rem',
  alignItems: 'flex-start',
  padding: '0.7rem 0.8rem',
  borderRadius: '0.75rem',
  border: `1px solid ${COLORS.warningOnDark}`,
  backgroundColor: 'rgba(245, 192, 99, 0.1)',
  color: COLORS.warningTextOnDark,
  fontSize: '0.9rem',
  lineHeight: 1.45,
};

/** Prominent warning when savings don't cover this offer's down payment + costs. Renders nothing otherwise. */
export function ShortfallBanner({ path }: { path: MortgagePathResult }) {
  const { t, formatters } = useLanguage();
  const shortfall = path.contributionBreakdown.savingsShortfall;
  if (shortfall <= 0) {
    return null;
  }
  return (
    <div role="alert" style={shortfallBannerStyle}>
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={COLORS.warningOnDark} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flex: 'none', marginTop: '1px' }}>
        <path d="M12 3l10 18H2z" />
        <path d="M12 10v5M12 18h.01" />
      </svg>
      <span>{t.mobile.shortfallBanner(formatters.currency0.format(shortfall))}</span>
    </div>
  );
}

const differenceStripStyle: CSSProperties = {
  display: 'flex',
  gap: '0.6rem',
  alignItems: 'center',
  padding: '0.65rem 0.8rem',
  borderRadius: '0.75rem',
  border: `1px solid ${COLORS.brand.mustard}73`,
  backgroundColor: COLORS.brand.mustardTint,
  color: COLORS.textPrimary,
  fontSize: '0.9rem',
  lineHeight: 1.4,
};

/**
 * One line answering "what do the bonuses save?" so the two bank tabs can
 * be compared without flipping back and forth. Plain subtraction of the two
 * engine figures; hidden when either figure is unavailable.
 */
export function BankDifferenceStrip({ bonified, nonBonified }: { bonified: MortgagePathResult; nonBonified: MortgagePathResult }) {
  const { t, formatters } = useLanguage();
  if (bonified.monthlyQuota === null || nonBonified.monthlyQuota === null || !bonified.costOfCredit || !nonBonified.costOfCredit) {
    return null;
  }
  const quotaSaving = Math.round(nonBonified.monthlyQuota - bonified.monthlyQuota);
  const costSaving = Math.round(nonBonified.costOfCredit.totalCostOfCredit - bonified.costOfCredit.totalCostOfCredit);
  const text =
    quotaSaving > 0 || costSaving > 0
      ? t.mobile.differenceSaving(formatters.currency0.format(Math.max(quotaSaving, 0)), formatters.currency0.format(Math.max(costSaving, 0)))
      : t.mobile.differenceNone;

  return (
    <p style={{ ...differenceStripStyle, margin: 0 }}>
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={COLORS.brand.mustard} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flex: 'none' }}>
        <path d="M7 4v16M7 20l-3-3M7 20l3-3M17 20V4M17 4l-3 3M17 4l3 3" />
      </svg>
      <span>{text}</span>
    </p>
  );
}

const tableStyle: CSSProperties = {
  width: '100%',
  borderCollapse: 'separate',
  borderSpacing: 0,
  fontSize: '0.82rem',
  fontVariantNumeric: 'tabular-nums',
  tableLayout: 'fixed',
};

const cellStyle: CSSProperties = {
  padding: '0.55rem 0.3rem',
  textAlign: 'right',
  borderBottom: `1px solid ${COLORS.border}33`,
  color: COLORS.textPrimary,
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
};

const rowHeaderStyle: CSSProperties = {
  ...cellStyle,
  textAlign: 'left',
  paddingLeft: 0,
  color: COLORS.textSecondary,
  fontWeight: 500,
  whiteSpace: 'normal',
};

const brokerCellStyle: CSSProperties = {
  ...cellStyle,
  backgroundColor: COLORS.brand.mustardTint,
  fontWeight: 700,
};

/**
 * The three options side by side on one screen (bank bonified / bank
 * non-bonified / broker): payment, LTV, loan, upfront contribution, savings
 * shortfall and total cost — the comparison a phone user would otherwise
 * have to rebuild by scrolling across two screens.
 */
export function ChannelComparisonTable({ output }: { output: SimulatorOutput }) {
  const { t, formatters } = useLanguage();
  const paths = [output.bankBonified, output.bankNonBonified, output.broker];
  const rows = t.mobile.comparisonRows;
  const money = (value: number | null | undefined) => (value === null || value === undefined ? '—' : formatters.currency0.format(value));

  const metricRows: Array<{ label: string; values: string[]; warn?: boolean[] }> = [
    { label: rows.quota, values: paths.map((path) => money(path.monthlyQuota)) },
    // percent2, exactly as the offer cards print it, so the same LTV never reads differently on two screens.
    { label: rows.ltv, values: paths.map((path) => `${formatters.percent2.format(path.actualLtvPercentage)}%`) },
    { label: rows.loan, values: paths.map((path) => money(path.loanPrincipal)) },
    { label: rows.contribution, values: paths.map((path) => money(path.contributionBreakdown.total)) },
    {
      label: rows.shortfall,
      values: paths.map((path) => money(path.contributionBreakdown.savingsShortfall)),
      warn: paths.map((path) => path.contributionBreakdown.savingsShortfall > 0),
    },
    { label: rows.totalCost, values: paths.map((path) => money(path.costOfCredit?.totalCostOfCredit)) },
  ];

  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
      <h3 style={{ margin: 0, fontSize: '1.1rem', color: COLORS.textPrimary }}>{t.mobile.comparisonTitle}</h3>
      <table style={tableStyle}>
        <caption style={{ position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>
          {t.mobile.comparisonTitle}
        </caption>
        <colgroup>
          <col style={{ width: '26%' }} />
          <col />
          <col />
          <col />
        </colgroup>
        <thead>
          <tr>
            <td style={{ ...rowHeaderStyle, borderBottomColor: 'transparent' }} />
            {paths.map((path) => (
              <th
                key={path.channel}
                scope="col"
                style={
                  path.channel === 'BROKER'
                    ? { ...brokerCellStyle, color: COLORS.brand.mustard, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.04em', borderRadius: '0.5rem 0.5rem 0 0' }
                    : { ...cellStyle, color: COLORS.textSecondary, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: 700 }
                }
              >
                {t.mobile.comparisonColumns[path.channel]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {metricRows.map((row, rowIndex) => {
            const last = rowIndex === metricRows.length - 1;
            return (
              <tr key={row.label}>
                <th scope="row" style={last ? { ...rowHeaderStyle, borderBottom: 'none' } : rowHeaderStyle}>
                  {row.label}
                </th>
                {row.values.map((value, index) => {
                  const base = paths[index].channel === 'BROKER' ? brokerCellStyle : cellStyle;
                  const style: CSSProperties = {
                    ...base,
                    ...(row.warn?.[index] ? { color: COLORS.warningTextOnDark } : null),
                    ...(last ? { borderBottom: 'none' } : null),
                    ...(last && paths[index].channel === 'BROKER' ? { borderRadius: '0 0 0.5rem 0.5rem' } : null),
                  };
                  return (
                    <td key={paths[index].channel} style={style}>
                      {value}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
      <p style={{ margin: 0, fontSize: '0.78rem', color: COLORS.textSecondary }}>{t.mobile.comparisonHint}</p>
    </section>
  );
}
