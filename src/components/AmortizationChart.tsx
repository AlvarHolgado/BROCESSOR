/**
 * Responsive line chart: remaining principal vs. cumulative interest over
 * the loan term. Hand-rolled inline SVG (viewBox + width:100%) rather than a
 * charting library — the dataset is small (a few hundred points at most) and
 * this avoids pulling in a heavy dependency for a single chart.
 *
 * Phones get their own, narrower geometry (CHART_LAYOUTS.mobile): the SVG is
 * scaled to the screen width, so drawing it at ~360 units instead of 640
 * keeps axis labels at a readable ~12px instead of shrinking them to ~6px.
 */

import { useMemo } from 'react';
import type { AmortizationRow } from '../types/simulator';
import { COLORS } from '../styles/theme';
import { useLanguage } from '../i18n/LanguageContext';
import { useIsMobile } from '../hooks/useMediaQuery';

export interface AmortizationChartProps {
  schedule: AmortizationRow[];
}

interface ChartLayout {
  width: number;
  height: number;
  paddingLeft: number;
  paddingRight: number;
  paddingTop: number;
  paddingBottom: number;
  fontSize: number;
  strokeWidth: number;
  yTickCount: number;
  /** Year step between x-axis labels for terms over 20 years. */
  longTermYearStep: number;
}

const CHART_LAYOUTS: Record<'desktop' | 'mobile', ChartLayout> = {
  desktop: { width: 640, height: 320, paddingLeft: 76, paddingRight: 16, paddingTop: 16, paddingBottom: 36, fontSize: 11, strokeWidth: 2.5, yTickCount: 4, longTermYearStep: 5 },
  mobile: { width: 360, height: 240, paddingLeft: 74, paddingRight: 22, paddingTop: 12, paddingBottom: 30, fontSize: 12, strokeWidth: 2.5, yTickCount: 3, longTermYearStep: 10 },
};

interface ChartPoint {
  month: number;
  remainingBalance: number;
  cumulativeInterest: number;
}

function buildChartPoints(schedule: AmortizationRow[]): ChartPoint[] {
  if (schedule.length === 0) {
    return [];
  }

  const initialPrincipal = schedule[0].remainingBalance + schedule[0].principalPaid;
  const points: ChartPoint[] = [{ month: 0, remainingBalance: initialPrincipal, cumulativeInterest: 0 }];

  let cumulativeInterest = 0;
  for (const row of schedule) {
    cumulativeInterest += row.interestPaid;
    points.push({ month: row.monthNumber, remainingBalance: row.remainingBalance, cumulativeInterest });
  }

  return points;
}

function yearTickStep(totalYears: number, layout: ChartLayout): number {
  if (totalYears <= 10) return layout === CHART_LAYOUTS.mobile ? 2 : 1;
  if (totalYears <= 20) return layout === CHART_LAYOUTS.mobile ? 5 : 2;
  return layout.longTermYearStep;
}

export function AmortizationChart({ schedule }: AmortizationChartProps) {
  const { t, formatters } = useLanguage();
  const isMobile = useIsMobile();
  const layout = isMobile ? CHART_LAYOUTS.mobile : CHART_LAYOUTS.desktop;
  const VIEWBOX_WIDTH = layout.width;
  const VIEWBOX_HEIGHT = layout.height;
  const PADDING_LEFT = layout.paddingLeft;
  const PADDING_RIGHT = layout.paddingRight;
  const PADDING_TOP = layout.paddingTop;
  const PADDING_BOTTOM = layout.paddingBottom;
  const INNER_WIDTH = VIEWBOX_WIDTH - PADDING_LEFT - PADDING_RIGHT;
  const INNER_HEIGHT = VIEWBOX_HEIGHT - PADDING_TOP - PADDING_BOTTOM;
  const Y_AXIS_TICK_COUNT = layout.yTickCount;
  const points = useMemo(() => buildChartPoints(schedule), [schedule]);

  if (points.length === 0) {
    return null;
  }

  const totalMonths = points[points.length - 1].month;
  const totalYears = Math.round(totalMonths / 12);
  const maxValue = Math.max(...points.map((point) => Math.max(point.remainingBalance, point.cumulativeInterest)));

  const xScale = (month: number) => PADDING_LEFT + (month / totalMonths) * INNER_WIDTH;
  const yScale = (value: number) => PADDING_TOP + INNER_HEIGHT - (value / maxValue) * INNER_HEIGHT;

  const balancePath = points.map((point) => `${xScale(point.month)},${yScale(point.remainingBalance)}`).join(' ');
  const interestPath = points.map((point) => `${xScale(point.month)},${yScale(point.cumulativeInterest)}`).join(' ');

  const yTicks = Array.from({ length: Y_AXIS_TICK_COUNT + 1 }, (_, index) => (maxValue / Y_AXIS_TICK_COUNT) * index);

  const tickStep = yearTickStep(totalYears, layout);
  const xTickYears = Array.from(
    { length: Math.floor(totalYears / tickStep) + 1 },
    (_, index) => index * tickStep
  ).filter((year) => year > 0);

  const finalInterest = points[points.length - 1].cumulativeInterest;

  return (
    <figure style={{ margin: 0 }}>
      <svg
        viewBox={`0 0 ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`}
        style={{ width: '100%', height: 'auto' }}
        role="img"
        aria-label={t.amortizationChart.chartAriaLabel(
          formatters.currency0.format(points[0].remainingBalance),
          formatters.currency0.format(finalInterest),
          totalYears
        )}
      >
        {yTicks.map((tickValue) => (
          <g key={tickValue}>
            <line
              x1={PADDING_LEFT}
              x2={VIEWBOX_WIDTH - PADDING_RIGHT}
              y1={yScale(tickValue)}
              y2={yScale(tickValue)}
              stroke={COLORS.border}
              strokeOpacity={0.35}
              strokeWidth={1}
            />
            <text
              x={PADDING_LEFT - 8}
              y={yScale(tickValue)}
              textAnchor="end"
              dominantBaseline="middle"
              fontSize={layout.fontSize}
              fill={COLORS.textSecondary}
            >
              {formatters.currencyCompact1.format(tickValue)}
            </text>
          </g>
        ))}

        {xTickYears.map((year) => (
          <text
            key={year}
            x={xScale(year * 12)}
            y={VIEWBOX_HEIGHT - PADDING_BOTTOM + 18}
            textAnchor="middle"
            fontSize={layout.fontSize}
            fill={COLORS.textSecondary}
          >
            {t.amortizationChart.yearLabel(year)}
          </text>
        ))}

        <line
          x1={PADDING_LEFT}
          x2={PADDING_LEFT}
          y1={PADDING_TOP}
          y2={VIEWBOX_HEIGHT - PADDING_BOTTOM}
          stroke={COLORS.border}
          strokeWidth={1}
        />
        <line
          x1={PADDING_LEFT}
          x2={VIEWBOX_WIDTH - PADDING_RIGHT}
          y1={VIEWBOX_HEIGHT - PADDING_BOTTOM}
          y2={VIEWBOX_HEIGHT - PADDING_BOTTOM}
          stroke={COLORS.border}
          strokeWidth={1}
        />

        <polyline points={balancePath} fill="none" stroke={COLORS.chart.principal} strokeWidth={layout.strokeWidth} />
        <polyline points={interestPath} fill="none" stroke={COLORS.chart.interest} strokeWidth={layout.strokeWidth} />
      </svg>

      <figcaption style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem 1.25rem', fontSize: isMobile ? '0.85rem' : '0.8rem', color: COLORS.textSecondary }}>
        <LegendItem color={COLORS.chart.principal} label={t.amortizationChart.principalLegend} />
        <LegendItem color={COLORS.chart.interest} label={t.amortizationChart.interestLegend} />
      </figcaption>
    </figure>
  );
}

function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
      <span style={{ width: '0.75rem', height: '0.75rem', borderRadius: '50%', backgroundColor: color }} />
      {label}
    </span>
  );
}
