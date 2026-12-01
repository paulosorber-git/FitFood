'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, useAnimate, useReducedMotion } from 'motion/react';
import type { DailySummary, MacroMetric } from '@/lib/nutrition/daily-summary';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { AnimatedNumber } from '@/components/motion/motion-primitives';
import {
  EASE_EXPRESSIVE,
  SPRING_EXPRESSIVE,
  isTestEnvironment,
  triggerHaptic,
} from '@/lib/motion';

export interface DayNutritionPoint {
  date: string;
  dayLetter: string;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  caloriesTarget: number;
  proteinTarget: number;
  fatTarget: number;
  carbsTarget: number;
  isSelected?: boolean;
}

export interface MacroBentoGridProps {
  summary: DailySummary;
  weeklyDays?: DayNutritionPoint[];
  onSelectDate?: (isoDate: string) => void;
  className?: string;
}

type DisplayMode = 'consumed' | 'remaining';
type HeroView = 'daily' | 'weekly';

function formatMacroReadout(metric: MacroMetric, mode: DisplayMode): string {
  if (mode === 'consumed') {
    return `${metric.consumed.toLocaleString()} / ${metric.target.toLocaleString()}g`;
  }
  if (metric.overTarget) {
    return `+${metric.delta.toLocaleString()} / ${metric.target.toLocaleString()}g`;
  }
  return `${metric.remaining.toLocaleString()} / ${metric.target.toLocaleString()}g`;
}

function MacroColumnBar({
  label,
  metric,
  fillVar,
  mode,
  delay = 0,
}: {
  label: string;
  metric: MacroMetric;
  fillVar: string;
  mode: DisplayMode;
  delay?: number;
}) {
  const clampedPct = Math.min(100, Math.max(0, metric.percent));
  const isTest = isTestEnvironment();
  return (
    <div className="flex flex-col items-start gap-1.5 min-w-0">
      <span className="w-full text-[13px] font-semibold text-foreground truncate">
        {label}
      </span>
      <div className="relative w-full h-2.5 rounded-[2px] bg-surface-sub overflow-hidden">
        <progress
          className="sr-only"
          max={100}
          value={clampedPct}
          aria-label={`${label} progress`}
        />
        <motion.div
          aria-hidden="true"
          initial={isTest ? false : { scaleX: 0 }}
          animate={{ scaleX: clampedPct / 100 }}
          transition={{
            duration: 0.65,
            delay: isTest ? 0 : delay,
            ease: EASE_EXPRESSIVE,
          }}
          style={{
            transformOrigin: 'left center',
            backgroundColor: fillVar,
          }}
          className="h-full w-full"
        />
      </div>
      <span className="w-full hero-macro-readout tabular-nums text-foreground whitespace-nowrap">
        {formatMacroReadout(metric, mode)}
      </span>
    </div>
  );
}

/**
 * MacroFactor-inspired Hero Card:
 * Slide 0: Daily Nutrition semicircular arc gauge + Protein/Fat/Carbs slim bars + Consumed/Remaining toggle (Pic 1).
 * Slide 1: 7-Day Nutrition & Targets multi-bar column matrix (Pic 4).
 */
export function MacroBentoGrid({
  summary,
  weeklyDays = [],
  onSelectDate,
  className = '',
}: MacroBentoGridProps) {
  const [mode, setMode] = useState<DisplayMode>('consumed');
  const [heroView, setHeroView] = useState<HeroView>('daily');
  const swipeStartX = useRef<number | null>(null);

  const switchHeroView = (nextView: HeroView) => {
    if (nextView === heroView) return;
    triggerHaptic(8);
    setHeroView(nextView);
  };

  const { calories, protein, carbs, fat, fiber } = summary;

  // When a food is added to this day, the bib gives one short "stamp" so the change registers.
  // The grid is re-keyed per date, so a rising logsCount here always means a new entry.
  const [bibScope, animateBib] = useAnimate<HTMLDivElement>();
  const prefersReducedMotion = useReducedMotion();
  const prevLogsCount = useRef(summary.logsCount);
  useEffect(() => {
    const added = summary.logsCount > prevLogsCount.current;
    prevLogsCount.current = summary.logsCount;
    if (!added || prefersReducedMotion || isTestEnvironment() || !bibScope.current) return;
    animateBib(
      bibScope.current,
      { scale: [1, 1.025, 1] },
      { duration: 0.42, ease: EASE_EXPRESSIVE }
    );
  }, [summary.logsCount, prefersReducedMotion, animateBib, bibScope]);

  // Semicircular 240-deg open horseshoe arc (bottom gap from 30deg to 150deg)
  const size = 180;
  const cx = size / 2;
  const cy = size / 2 + 4;
  const radius = 78;
  const strokeWidth = 14;
  const circumference = 2 * Math.PI * radius;
  const arcSpan = circumference * (240 / 360);
  const clampedPercent = Math.min(100, Math.max(0, calories.percent));
  const activeSpan = arcSpan * (clampedPercent / 100);

  const centerPrimaryText =
    mode === 'consumed'
      ? calories.consumed.toLocaleString()
      : calories.overTarget
      ? `+${calories.delta.toLocaleString()}`
      : calories.remaining.toLocaleString();

  const centerSubLabel =
    mode === 'consumed'
      ? 'Consumed'
      : calories.overTarget
      ? 'Surplus'
      : 'Remaining';

  const leftFlankText = calories.overTarget
    ? `+${calories.delta.toLocaleString()}`
    : calories.remaining.toLocaleString();
  const leftFlankLabel = calories.overTarget ? 'Surplus' : 'Remaining';

  return (
    <section
      aria-label="Daily Nutrition Summary"
      onTouchStart={(e) => {
        swipeStartX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (swipeStartX.current === null) return;
        const dx = (e.changedTouches[0]?.clientX ?? swipeStartX.current) - swipeStartX.current;
        swipeStartX.current = null;
        if (Math.abs(dx) < 52) return;
        if (dx < 0 && heroView === 'daily') switchHeroView('weekly');
        if (dx > 0 && heroView === 'weekly') switchHeroView('daily');
      }}
      className={`hero-container rounded-lg bg-card border border-border p-3 sm:p-4 lg:p-5 flex flex-col justify-between gap-3.5 min-w-0 ${className}`}
    >
      {/* Top Card Header + Slide Switcher Dots (Pics 1 & 4) */}
      <div className="flex items-center justify-between gap-2 min-w-0">
        <h2 className="flex-1 pl-1 text-2xl font-extrabold leading-none text-foreground truncate min-w-0">
          {heroView === 'daily' ? 'Daily Nutrition' : 'Nutrition & Targets'}
        </h2>

        <SegmentedControl
          role="tablist"
          ariaLabel="Nutrition hero view"
          value={heroView}
          onChange={switchHeroView}
          className="bg-surface-sub/90 p-1 shrink-0"
          buttonClassName="px-3 py-1.5 sm:py-1 text-[13px] sm:text-xs"
          options={[
            { value: 'daily', id: 'hero-daily-tab', label: 'Today' },
            { value: 'weekly', id: 'hero-weekly-tab', label: '7-Day' },
          ]}
        />
      </div>

      {/* Stacked CSS Grid Stage keeps both tabpanels mounted for seamless cross-slides */}
      <div className="grid overflow-hidden">
        {/* View 0: Daily Nutrition Arc & 3 Macro Bars (Pic 1) */}
        <div
          role="tabpanel"
          aria-labelledby="hero-daily-tab"
          aria-hidden={heroView !== 'daily'}
          inert={heroView !== 'daily' ? true : undefined}
          className={`[grid-area:1/1] space-y-4 hero-panel-slide ${
            heroView === 'daily'
              ? 'hero-panel-active'
              : 'hero-panel-off-left pointer-events-none select-none'
          }`}
        >
          {/* The bib: horseshoe arc + flanking numbers on the one orange surface */}
          <div ref={bibScope} className="bib-surface rounded-md grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-1 sm:gap-3 px-2 pt-3 pb-2">
            {/* Left Flanking Metric */}
            <div className="text-center min-w-0">
              <div className="hero-flank-value text-foreground truncate">
                <AnimatedNumber
                  value={calories.overTarget ? calories.delta : calories.remaining}
                  format={(n) =>
                    calories.overTarget
                      ? `+${Math.round(n).toLocaleString()}`
                      : Math.round(n).toLocaleString()
                  }
                />
              </div>
              <div className="text-[13px] font-medium text-muted-foreground mt-0.5">
                {leftFlankLabel}
              </div>
            </div>

            {/* Center Horseshoe Arc */}
            <div className="relative flex items-center justify-center hero-arc-box shrink-0">
              <svg
                viewBox={`0 0 ${size} ${size}`}
                className="w-full h-full overflow-visible"
                aria-label={`Calorie intake ${calories.consumed} of ${calories.target} kcal`}
              >
                {/* Track */}
                <circle
                  cx={cx}
                  cy={cy}
                  r={radius}
                  fill="none"
                  stroke="var(--surface-sub)"
                  strokeWidth={strokeWidth}
                  strokeDasharray={`${arcSpan} ${circumference}`}
                  strokeLinecap="butt"
                  transform={`rotate(150 ${cx} ${cy})`}
                />
                {/* Progress stroke (ink on the bib) */}
                {activeSpan > 0 && (
                  <motion.circle
                    cx={cx}
                    cy={cy}
                    r={radius}
                    fill="none"
                    stroke="var(--macro-calories)"
                    strokeWidth={strokeWidth}
                    strokeDasharray={`${arcSpan} ${circumference}`}
                    initial={
                      isTestEnvironment()
                        ? false
                        : { strokeDashoffset: arcSpan }
                    }
                    animate={{ strokeDashoffset: arcSpan - activeSpan }}
                    transition={{
                      duration: 0.78,
                      ease: EASE_EXPRESSIVE,
                    }}
                    strokeLinecap="butt"
                    transform={`rotate(150 ${cx} ${cy})`}
                  />
                )}
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center pt-2 px-4 text-center pointer-events-none">
                <span
                  data-digits={centerPrimaryText.length >= 6 ? 'long' : undefined}
                  className="hero-center-value text-foreground"
                >
                  <AnimatedNumber
                    value={
                      mode === 'consumed'
                        ? calories.consumed
                        : calories.overTarget
                          ? calories.delta
                          : calories.remaining
                    }
                    format={(n) =>
                      mode === 'remaining' && calories.overTarget
                        ? `+${Math.round(n).toLocaleString()}`
                        : Math.round(n).toLocaleString()
                    }
                  />
                </span>
                <span className="text-[13px] font-medium text-muted-foreground mt-1">
                  {centerSubLabel}
                </span>
              </div>
            </div>

            {/* Right Flanking Metric */}
            <div className="text-center min-w-0">
              <div className="hero-flank-value text-foreground truncate">
                <AnimatedNumber value={calories.target} />
              </div>
              <div className="text-[13px] font-medium text-muted-foreground mt-0.5">
                Target
              </div>
            </div>
          </div>

          {/* 3-Column Macro Slim Progress Row (Protein, Fat, Carbs) */}
          <div className="grid grid-cols-3 gap-3 sm:gap-4 min-w-0 px-1">
            <MacroColumnBar
              label="Protein"
              metric={protein}
              fillVar="var(--macro-protein)"
              mode={mode}
              delay={0.08}
            />
            <MacroColumnBar
              label="Fat"
              metric={fat}
              fillVar="var(--macro-fat)"
              mode={mode}
              delay={0.16}
            />
            <MacroColumnBar
              label="Carbs"
              metric={carbs}
              fillVar="var(--macro-carbs)"
              mode={mode}
              delay={0.24}
            />
          </div>

          {/* Fiber subtle secondary line */}
          <div className="flex items-center gap-2 px-1 text-[13px] text-muted-foreground tabular-nums">
            <span aria-hidden="true" className="w-2.5 h-2.5 rounded-[2px] bg-[var(--macro-fiber)]" />
            <span>
              Fiber:{' '}
              <strong className="text-foreground font-semibold">
                {mode === 'consumed'
                  ? fiber.consumed.toLocaleString()
                  : fiber.overTarget
                  ? `+${fiber.delta.toLocaleString()}`
                  : fiber.remaining.toLocaleString()}
              </strong>{' '}
              / {fiber.target.toLocaleString()}g
            </span>
          </div>
        </div>

        {/* View 1: 7-Day Nutrition & Targets Columns (Pic 4 left phone) */}
        <div
          role="tabpanel"
          aria-labelledby="hero-weekly-tab"
          aria-hidden={heroView !== 'weekly'}
          inert={heroView !== 'weekly' ? true : undefined}
          className={`[grid-area:1/1] space-y-4 pt-1 hero-panel-slide ${
            heroView === 'weekly'
              ? 'hero-panel-active'
              : 'hero-panel-off-right pointer-events-none select-none'
          }`}
        >
          <div className="hero-weekly-grid">
            <div className="grid grid-cols-7 gap-1 sm:gap-1.5 min-w-0">
              {(weeklyDays.length > 0
                ? weeklyDays
                : [
                    {
                      date: 'today',
                      dayLetter: 'T',
                      calories: calories.consumed,
                      protein: protein.consumed,
                      fat: fat.consumed,
                      carbs: carbs.consumed,
                      caloriesTarget: calories.target,
                      proteinTarget: protein.target,
                      fatTarget: fat.target,
                      carbsTarget: carbs.target,
                      isSelected: true,
                    },
                  ]
              ).map((day) => {
                const calPct = Math.min(
                  100,
                  day.caloriesTarget > 0 ? Math.round((day.calories / day.caloriesTarget) * 100) : 0
                );
                const proPct = Math.min(
                  100,
                  day.proteinTarget > 0 ? Math.round((day.protein / day.proteinTarget) * 100) : 0
                );
                const fatPct = Math.min(
                  100,
                  day.fatTarget > 0 ? Math.round((day.fat / day.fatTarget) * 100) : 0
                );
                const carbPct = Math.min(
                  100,
                  day.carbsTarget > 0 ? Math.round((day.carbs / day.carbsTarget) * 100) : 0
                );

                return (
                  <button
                    key={day.date}
                    type="button"
                    tabIndex={heroView === 'weekly' ? 0 : -1}
                    onClick={() => onSelectDate?.(day.date)}
                    disabled={!onSelectDate}
                    className={`tactile-press min-h-[44px] flex flex-col items-center gap-1.5 py-1.5 px-1 rounded-md transition-colors ${
                      day.isSelected
                        ? 'border border-foreground bg-surface-sub/45'
                        : 'border border-transparent hover:bg-surface-sub/35'
                    }`}
                    aria-label={`Select ${day.date}`}
                  >
                    {[
                      { pct: calPct, color: 'var(--macro-calories)' },
                      { pct: proPct, color: 'var(--macro-protein)' },
                      { pct: fatPct, color: 'var(--macro-fat)' },
                      { pct: carbPct, color: 'var(--macro-carbs)' },
                    ].map((bar, idx) => (
                      <div
                        key={idx}
                        className="w-2.5 h-7 rounded-[1px] bg-surface-sub overflow-hidden"
                      >
                        <div
                          className="w-full h-full macro-bar-fill-y"
                          style={{
                            transform: `scaleY(${bar.pct / 100})`,
                            backgroundColor: bar.color,
                          }}
                        />
                      </div>
                    ))}
                    <span className="text-xs font-semibold text-muted-foreground mt-0.5">
                      {day.dayLetter}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Right / Stacked Target Numeric Summary */}
            <div className="hero-weekly-summary tabular-nums">
              <div>
                <div className="bib-numeral text-lg leading-tight text-foreground">
                  {mode === 'consumed'
                    ? calories.consumed.toLocaleString()
                    : calories.overTarget
                    ? `+${calories.delta.toLocaleString()}`
                    : calories.remaining.toLocaleString()}{' '}
                  <span className="font-sans text-xs font-normal text-muted-foreground">kcal</span>
                </div>
                <div className="text-xs text-muted-foreground">
                  of {calories.target.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="bib-numeral text-lg leading-tight text-foreground">
                  {mode === 'consumed'
                    ? protein.consumed.toLocaleString()
                    : protein.overTarget
                    ? `+${protein.delta.toLocaleString()}`
                    : protein.remaining.toLocaleString()}{' '}
                  <span className="font-sans text-xs font-semibold text-[var(--macro-protein)]">P</span>
                </div>
                <div className="text-xs text-muted-foreground">of {protein.target.toLocaleString()}g</div>
              </div>
              <div>
                <div className="bib-numeral text-lg leading-tight text-foreground">
                  {mode === 'consumed'
                    ? fat.consumed.toLocaleString()
                    : fat.overTarget
                    ? `+${fat.delta.toLocaleString()}`
                    : fat.remaining.toLocaleString()}{' '}
                  <span className="font-sans text-xs font-semibold text-[var(--macro-fat)]">F</span>
                </div>
                <div className="text-xs text-muted-foreground">of {fat.target.toLocaleString()}g</div>
              </div>
              <div>
                <div className="bib-numeral text-lg leading-tight text-foreground">
                  {mode === 'consumed'
                    ? carbs.consumed.toLocaleString()
                    : carbs.overTarget
                    ? `+${carbs.delta.toLocaleString()}`
                    : carbs.remaining.toLocaleString()}{' '}
                  <span className="font-sans text-xs font-semibold text-[var(--macro-carbs)]">C</span>
                </div>
                <div className="text-xs text-muted-foreground">of {carbs.target.toLocaleString()}g</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Consumed | Remaining toggle */}
      <div className="flex justify-center pt-1">
        <SegmentedControl
          role="group"
          ariaLabel="Nutrition metric display mode"
          value={mode}
          onChange={(next) => {
            triggerHaptic(6);
            setMode(next);
          }}
          className="bg-surface-sub p-1"
          buttonClassName="px-4 py-2 sm:py-1.5 text-[13px]"
          options={[
            { value: 'consumed', label: 'Consumed' },
            { value: 'remaining', label: 'Remaining' },
          ]}
        />
      </div>
    </section>
  );
}
