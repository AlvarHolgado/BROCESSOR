/**
 * Shared chrome around every wizard screen: a "Step X of N" progress header
 * with a step indicator bar, and a sticky bottom navigation bar with an
 * outline "Back" button and a filled primary "Continue"-style button. Text
 * comes from the active language's Dictionary (see /i18n) via useLanguage().
 * Purely presentational/navigational — screen content and validation stay
 * in each screen component.
 *
 * Phones (useIsMobile) get the same chrome, compacted: a one-line header
 * whose step label opens a step menu (jump straight back to the data, the
 * bank comparison or the breakdown without paging through every screen), a
 * thinner progress bar, an icon-only Back button next to a full-width
 * primary button, and safe-area padding for the iPhone home bar. The shell
 * also publishes its header/nav heights as CSS variables
 * (--wizard-header-h / --wizard-nav-h) so sticky sub-headers (Screen 4's
 * tabs) and the chat launcher can sit next to them instead of under them.
 */

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { COLORS, FONTS } from '../styles/theme';
import { useLanguage } from '../i18n/LanguageContext';
import { useIsMobile } from '../hooks/useMediaQuery';

export const TOTAL_WIZARD_STEPS = 8;

/** Steps that live inside this shell and can appear in the step menu. */
const SHELL_STEPS = [2, 3, 4, 5, 6, 7] as const;
export type ShellStep = (typeof SHELL_STEPS)[number];

// Deliberately a flat, solid navy fill — no texture, gradient, or decorative
// graphic. Per an explicit design directive, the rich hero treatment (light
// ribbons, the gold-lit monument, the navy/gold gradient mesh — see
// HeroBackdrop.tsx) is reserved for the 3 cover/hero screens
// (Screen0LanguageSelect, Screen1Welcome, Screen8Closing); every operational
// wizard screen (steps 2-7, all rendered through this shell) stays a clean,
// high-focus, distraction-free navy surface.
const pageStyle: CSSProperties = {
  minHeight: '100vh',
  display: 'flex',
  flexDirection: 'column',
  backgroundColor: COLORS.background,
};

const headerStyle: CSSProperties = {
  position: 'sticky',
  top: 0,
  zIndex: 3,
  backgroundColor: COLORS.background,
  padding: '1.25rem 1.5rem 1rem',
  borderBottom: `1px solid ${COLORS.border}33`,
};

const mobileHeaderStyle: CSSProperties = {
  ...headerStyle,
  padding: 'calc(0.6rem + env(safe-area-inset-top)) 1rem 0.6rem',
};

const headerRowStyle: CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'baseline',
  maxWidth: '960px',
  margin: '0 auto 0.6rem',
};

const mobileHeaderRowStyle: CSSProperties = {
  ...headerRowStyle,
  alignItems: 'center',
  margin: '0 0 0.45rem',
  gap: '0.75rem',
};

const brandStyle: CSSProperties = {
  fontFamily: FONTS.serif,
  fontWeight: 700,
  fontSize: '1.1rem',
  color: COLORS.textPrimary,
  margin: 0,
};

const stepLabelStyle: CSSProperties = {
  color: COLORS.textSecondary,
  fontSize: '0.85rem',
  fontWeight: 600,
};

const stepMenuButtonStyle: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '0.35rem',
  minHeight: '44px',
  padding: '0 0.25rem 0 0.75rem',
  marginRight: '-0.25rem',
  border: 'none',
  borderRadius: '999px',
  background: 'none',
  color: COLORS.textSecondary,
  fontSize: '0.85rem',
  fontWeight: 600,
  fontFamily: FONTS.sans,
  cursor: 'pointer',
};

const progressTrackStyle: CSSProperties = {
  maxWidth: '960px',
  margin: '0 auto',
  display: 'grid',
  gridTemplateColumns: `repeat(${TOTAL_WIZARD_STEPS}, 1fr)`,
  gap: '0.4rem',
};

function progressSegmentStyle(filled: boolean, mobile: boolean): CSSProperties {
  return {
    height: mobile ? '4px' : '6px',
    borderRadius: '3px',
    backgroundColor: filled ? COLORS.brand.mustard : `${COLORS.border}33`,
  };
}

const segmentButtonStyle: CSSProperties = {
  border: 'none',
  padding: 0,
  background: 'none',
  cursor: 'pointer',
  display: 'block',
};

const mainStyle: CSSProperties = {
  flex: 1,
  width: '100%',
  maxWidth: '960px',
  margin: '0 auto',
  padding: '1.5rem 1.5rem 6.5rem',
  boxSizing: 'border-box',
};

// Bottom room for the chat launcher / guide bar that floats above the nav.
const mobileMainStyle: CSSProperties = {
  ...mainStyle,
  padding: '1rem 1rem 5.5rem',
};

const bottomNavStyle: CSSProperties = {
  position: 'sticky',
  bottom: 0,
  zIndex: 3,
  backgroundColor: COLORS.surface,
  borderTop: `1px solid ${COLORS.border}33`,
  padding: '1rem 1.5rem',
  boxShadow: '0 -2px 8px rgba(0, 0, 0, 0.35)',
};

const mobileBottomNavStyle: CSSProperties = {
  ...bottomNavStyle,
  padding: '0.7rem 1rem calc(0.7rem + env(safe-area-inset-bottom))',
};

const bottomNavRowStyle: CSSProperties = {
  maxWidth: '960px',
  margin: '0 auto',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: '1rem',
};

const mobileBottomNavRowStyle: CSSProperties = {
  ...bottomNavRowStyle,
  gap: '0.6rem',
};

// Visual treatment (gradient, border, glow, hover/active/disabled states) comes
// from the shared .btn-pill/.btn-pill-outline classes in global.css — these
// inline styles are layout-only (padding/font weight), left as plain objects
// so JSX can still merge in nothing else beyond the className.
const outlineButtonStyle: CSSProperties = {
  padding: '0.75rem 1.5rem',
  fontWeight: 600,
};

const primaryButtonStyle: CSSProperties = {
  padding: '0.75rem 1.75rem',
  fontWeight: 700,
};

const mobileBackButtonStyle: CSSProperties = {
  width: '48px',
  height: '48px',
  flex: 'none',
  padding: 0,
};

const mobilePrimaryButtonStyle: CSSProperties = {
  flex: 1,
  minHeight: '50px',
  padding: '0.6rem 1rem',
  fontWeight: 700,
  fontSize: '0.98rem',
  lineHeight: 1.25,
};

const stepMenuPanelStyle: CSSProperties = {
  position: 'absolute',
  top: '100%',
  right: '0.75rem',
  left: '0.75rem',
  marginTop: '0.35rem',
  padding: '0.4rem',
  borderRadius: '1rem',
  backgroundColor: COLORS.surface,
  border: `1px solid ${COLORS.border}55`,
  boxShadow: '0 16px 40px rgba(2, 8, 20, 0.6)',
  display: 'flex',
  flexDirection: 'column',
  gap: '0.15rem',
};

function stepMenuItemStyle(current: boolean, enabled: boolean): CSSProperties {
  return {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    minHeight: '48px',
    padding: '0 0.75rem',
    border: 'none',
    borderRadius: '0.7rem',
    backgroundColor: current ? COLORS.brand.mustardTint : 'transparent',
    color: enabled || current ? COLORS.textPrimary : COLORS.textSecondary,
    opacity: enabled || current ? 1 : 0.55,
    fontSize: '1rem',
    fontWeight: current ? 700 : 500,
    fontFamily: FONTS.sans,
    textAlign: 'left',
    cursor: enabled ? 'pointer' : 'default',
  };
}

function stepNumberBadgeStyle(current: boolean): CSSProperties {
  return {
    width: '28px',
    height: '28px',
    flex: 'none',
    borderRadius: '50%',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '0.8rem',
    fontWeight: 700,
    backgroundColor: current ? COLORS.brand.mustard : 'transparent',
    color: current ? COLORS.brand.navyTrim : COLORS.textSecondary,
    border: current ? 'none' : `1.5px solid ${COLORS.border}88`,
  };
}

export interface WizardShellProps {
  step: number;
  onBack?: () => void;
  onContinue?: () => void;
  continueLabel?: string;
  continueDisabled?: boolean;
  /** Jump straight to another wizard step (step menu on phones, progress segments on desktop). Omit to keep the bar purely informative. */
  onStepSelect?: (step: ShellStep) => void;
  /** Whether a given step can be jumped to right now (e.g. results only once the form validates). Defaults to "never". */
  canSelectStep?: (step: ShellStep) => boolean;
  children: ReactNode;
}

function ChevronIcon({ direction, color }: { direction: 'down' | 'up' | 'left'; color: string }) {
  const path = direction === 'down' ? 'M6 9l6 6 6-6' : direction === 'up' ? 'M6 15l6-6 6 6' : 'M15 6l-6 6 6 6';
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d={path} />
    </svg>
  );
}

/** Mirrors an element's height into a CSS custom property on <html>, for siblings that must stack against it. */
function usePublishHeight(cssVariable: string) {
  const ref = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const element = ref.current;
    const root = document.documentElement;
    if (!element) {
      return;
    }
    const publish = () => root.style.setProperty(cssVariable, `${element.getBoundingClientRect().height}px`);
    publish();
    if (typeof ResizeObserver === 'undefined') {
      return () => root.style.removeProperty(cssVariable);
    }
    const observer = new ResizeObserver(publish);
    observer.observe(element);
    return () => {
      observer.disconnect();
      root.style.removeProperty(cssVariable);
    };
  }, [cssVariable]);
  return ref;
}

export function WizardShell({ step, onBack, onContinue, continueLabel, continueDisabled, onStepSelect, canSelectStep, children }: WizardShellProps) {
  const { t } = useLanguage();
  const isMobile = useIsMobile();
  const [stepMenuOpen, setStepMenuOpen] = useState(false);
  const headerRef = usePublishHeight('--wizard-header-h');
  const navRef = usePublishHeight('--wizard-nav-h');

  const isSelectable = (target: ShellStep) => Boolean(onStepSelect) && target !== step && (canSelectStep?.(target) ?? false);
  const selectStep = (target: ShellStep) => {
    if (!isSelectable(target)) {
      return;
    }
    setStepMenuOpen(false);
    onStepSelect?.(target);
    window.scrollTo({ top: 0 });
  };

  // Close the step menu with Escape and whenever the step changes.
  useEffect(() => {
    setStepMenuOpen(false);
  }, [step]);
  useEffect(() => {
    if (!stepMenuOpen) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setStepMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stepMenuOpen]);

  const stepName = t.common.stepNames[step as ShellStep];
  const showStepMenu = isMobile && Boolean(onStepSelect);

  return (
    <div style={pageStyle}>
      <header ref={headerRef} style={isMobile ? mobileHeaderStyle : headerStyle}>
        <div style={isMobile ? mobileHeaderRowStyle : headerRowStyle}>
          <p style={isMobile ? { ...brandStyle, fontSize: '1.02rem' } : brandStyle}>{t.common.brand}</p>
          {showStepMenu ? (
            <button
              type="button"
              style={stepMenuButtonStyle}
              aria-haspopup="true"
              aria-expanded={stepMenuOpen}
              aria-label={t.common.stepMenuAria}
              onClick={() => setStepMenuOpen((open) => !open)}
            >
              <span>
                {t.common.stepShortLabel(step, TOTAL_WIZARD_STEPS)}
                {stepName ? <span style={{ color: COLORS.textPrimary }}>{` · ${stepName}`}</span> : null}
              </span>
              <ChevronIcon direction={stepMenuOpen ? 'up' : 'down'} color={COLORS.brand.mustard} />
            </button>
          ) : (
            <span style={stepLabelStyle}>{t.common.stepLabel(step, TOTAL_WIZARD_STEPS)}</span>
          )}
        </div>
        <div
          style={isMobile ? { ...progressTrackStyle, gap: '3px' } : progressTrackStyle}
          role="progressbar"
          aria-valuenow={step}
          aria-valuemin={1}
          aria-valuemax={TOTAL_WIZARD_STEPS}
        >
          {Array.from({ length: TOTAL_WIZARD_STEPS }, (_, index) => {
            const segmentStep = (index + 1) as ShellStep;
            const segment = <div style={progressSegmentStyle(index < step, isMobile)} />;
            // Desktop: completed/reachable segments double as shortcuts. Phones use the step menu instead (bigger targets).
            if (!isMobile && (SHELL_STEPS as readonly number[]).includes(segmentStep) && isSelectable(segmentStep)) {
              return (
                <button
                  key={index}
                  type="button"
                  style={segmentButtonStyle}
                  title={t.common.stepNames[segmentStep]}
                  aria-label={`${t.common.stepLabel(segmentStep, TOTAL_WIZARD_STEPS)} · ${t.common.stepNames[segmentStep]}`}
                  onClick={() => selectStep(segmentStep)}
                >
                  {segment}
                </button>
              );
            }
            return <div key={index}>{segment}</div>;
          })}
        </div>

        {showStepMenu && stepMenuOpen && (
          // Tap-outside-to-close layer (keyboard users close with Escape or the toggle button).
          <div aria-hidden="true" style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(2, 8, 20, 0.45)' }} onClick={() => setStepMenuOpen(false)} />
        )}
        {showStepMenu && stepMenuOpen && (
          <nav style={stepMenuPanelStyle} aria-label={t.common.stepMenuTitle}>
            {SHELL_STEPS.map((target) => {
              const current = target === step;
              const enabled = isSelectable(target);
              return (
                <button
                  key={target}
                  type="button"
                  style={stepMenuItemStyle(current, enabled)}
                  disabled={!enabled}
                  aria-current={current ? 'step' : undefined}
                  onClick={() => selectStep(target)}
                >
                  <span style={stepNumberBadgeStyle(current)}>{target}</span>
                  {t.common.stepNames[target]}
                </button>
              );
            })}
          </nav>
        )}
      </header>

      <main style={isMobile ? mobileMainStyle : mainStyle}>{children}</main>

      {(onBack || onContinue) && (
        <nav ref={navRef} style={isMobile ? mobileBottomNavStyle : bottomNavStyle}>
          <div style={isMobile ? mobileBottomNavRowStyle : bottomNavRowStyle}>
            {onBack ? (
              isMobile ? (
                <button type="button" className="btn-pill-outline" style={mobileBackButtonStyle} onClick={onBack} aria-label={t.common.back}>
                  <ChevronIcon direction="left" color={COLORS.textPrimary} />
                </button>
              ) : (
                <button type="button" className="btn-pill-outline" style={outlineButtonStyle} onClick={onBack}>
                  {t.common.back}
                </button>
              )
            ) : (
              <span />
            )}
            {onContinue && (
              <button
                type="button"
                className="btn-pill"
                style={isMobile ? mobilePrimaryButtonStyle : primaryButtonStyle}
                onClick={onContinue}
                disabled={continueDisabled}
              >
                {continueLabel ?? t.common.continueDefault}
              </button>
            )}
          </div>
        </nav>
      )}
    </div>
  );
}
