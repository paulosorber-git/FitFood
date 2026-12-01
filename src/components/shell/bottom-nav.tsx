"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  LayoutGrid,
  Apple,
  Plus,
  UtensilsCrossed,
  TrendingUp,
  Search,
  ScanBarcode,
  Sparkles,
} from "lucide-react";
import { useLoggerStore } from "@/stores/logger-store";
import {
  EASE_EXPRESSIVE,
  SPRING_PILL,
  SPRING_SNAPPY,
  isTestEnvironment,
  triggerHaptic,
} from "@/lib/motion";
import type { QuickActionType } from "./quick-action-dock";

export interface BottomNavProps {
  onOpenQuickActions: () => void;
  onDirectAction?: (action: QuickActionType) => void;
}

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS_LEFT: NavItem[] = [
  { label: "Dashboard", href: "/", icon: LayoutGrid },
  { label: "Food Log", href: "/log", icon: Apple },
];

const NAV_ITEMS_RIGHT: NavItem[] = [
  { label: "Trends", href: "/trends", icon: TrendingUp },
  { label: "Recipes", href: "/recipes", icon: UtensilsCrossed },
];

export function BottomNav({ onOpenQuickActions, onDirectAction }: BottomNavProps) {
  const pathname = usePathname() ?? "/";
  const setCommandPaletteOpen = useLoggerStore((s) => s.setCommandPaletteOpen);

  const showQuickSearchBar =
    Boolean(onDirectAction) &&
    (pathname === "/" || pathname.startsWith("/log"));

  const isItemActive = (href: string) => {
    if (href === "/") {
      return pathname === "/";
    }
    return pathname.startsWith(href);
  };

  return (
    <div
      style={{ viewTransitionName: "bottom-chrome" }}
      className="mobile-bottom-chrome fixed bottom-0 left-0 right-0 z-40 pointer-events-none lg:hidden"
    >
      {/* Persistent Quick Search Strip on Dashboard & Food Log */}
      <AnimatePresence initial={false}>
        {showQuickSearchBar && onDirectAction && (
          <motion.div
            key="quick-search-strip"
            initial={isTestEnvironment() ? false : { opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={isTestEnvironment() ? undefined : { opacity: 0, y: 14, scale: 0.96 }}
            transition={{ duration: 0.34, ease: EASE_EXPRESSIVE }}
          >
            <div className="max-w-2xl mx-auto pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:px-6 pb-2.5 pointer-events-auto">
              <div className="liquid-input-well surface-floating-bar rounded-md h-12 px-3 flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(8);
                  onDirectAction("search");
                }}
                aria-label="Search for a food"
                className="tactile-press flex-1 flex items-center gap-2.5 text-left text-muted-foreground hover:text-foreground transition-colors h-full min-w-0 group px-1.5"
              >
                <Search
                  className="w-[18px] h-[18px] shrink-0"
                  aria-hidden="true"
                />
                <span className="text-[15px] font-medium truncate">
                  Search for a food
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  triggerHaptic(8);
                  setCommandPaletteOpen(true);
                }}
                aria-label="Open command palette"
                className="hidden sm:inline-flex tactile-press items-center gap-1 px-2 py-1 rounded-sm border border-border text-xs font-medium text-muted-foreground hover:text-foreground shrink-0"
              >
                <span>⌘K</span>
              </button>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic(8);
                    onDirectAction("barcode");
                  }}
                  aria-label="Open barcode camera"
                  className="touch-target tactile-press min-w-[44px] min-h-[44px] sm:min-w-0 sm:px-3 sm:h-8 rounded-sm flex items-center justify-center gap-1.5 text-muted-foreground hover:text-foreground hover:bg-surface-sub"
                >
                  <ScanBarcode className="w-4 h-4" aria-hidden="true" />
                  <span className="hidden sm:inline text-xs font-medium">
                    Barcode
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic(8);
                    onDirectAction("ai-scan");
                  }}
                  aria-label="Open photo scanner"
                  className="touch-target tactile-press min-w-[44px] min-h-[44px] sm:min-w-0 sm:px-3 sm:h-8 rounded-sm flex items-center justify-center gap-1.5 text-foreground hover:bg-surface-sub"
                >
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span className="hidden sm:inline text-xs font-semibold">
                    AI Scan
                  </span>
                </button>
              </div>
            </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Docked tab bar: one flat strip, a lane marker for the active tab, and the bib-orange + */}
      <nav
        data-testid="bottom-nav"
        aria-label="Bottom Navigation"
        className="pointer-events-auto bg-surface-card border-t border-border pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]"
      >
        <div className="max-w-2xl mx-auto h-16 px-1 sm:px-4 flex items-stretch justify-between">
          <div className="flex items-stretch flex-1 min-w-0">
            {NAV_ITEMS_LEFT.map((item) => (
              <BottomNavLink key={item.href} item={item} active={isItemActive(item.href)} />
            ))}
          </div>

          <div className="px-3 sm:px-5 shrink-0 flex items-center">
            <motion.button
              type="button"
              onClick={onOpenQuickActions}
              aria-label="Open quick actions"
              whileTap={{ scale: 0.92 }}
              transition={SPRING_SNAPPY}
              className="group touch-target w-14 h-12 rounded-md bib-surface flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Plus
                className="w-6 h-6 stroke-[2.75] transition-transform duration-200 group-active:rotate-90"
                aria-hidden="true"
              />
            </motion.button>
          </div>

          <div className="flex items-stretch flex-1 min-w-0">
            {NAV_ITEMS_RIGHT.map((item) => (
              <BottomNavLink key={item.href} item={item} active={isItemActive(item.href)} />
            ))}
          </div>
        </div>
      </nav>
    </div>
  );
}

function BottomNavLink({ item, active }: { item: NavItem; active: boolean }) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      onClick={() => triggerHaptic(8)}
      className={`touch-target relative flex flex-col items-center justify-center gap-1 flex-1 min-w-0 min-h-[44px] transition-colors ${
        active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
      }`}
      aria-current={active ? "page" : undefined}
    >
      {active && (
        <motion.span
          layoutId="bottom-nav-active-lane"
          transition={SPRING_PILL}
          aria-hidden="true"
          className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-[3px] bg-foreground"
        />
      )}
      <Icon
        aria-hidden="true"
        className={`w-[22px] h-[22px] ${active ? "stroke-[2.25]" : "stroke-[1.75]"}`}
      />
      <span className={`text-xs leading-none whitespace-nowrap ${active ? "font-semibold" : "font-medium"}`}>
        {item.label}
      </span>
    </Link>
  );
}
