"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import {
  LayoutGrid,
  Apple,
  TrendingUp,
  UtensilsCrossed,
  Settings,
  Plus,
  Search,
  ScanBarcode,
  Sparkles,
} from "lucide-react";
import { FitfoodLogo } from "@/components/brand/fitfood-mark";
import { useLoggerStore } from "@/stores/logger-store";
import { SPRING_PILL, SPRING_SNAPPY, triggerHaptic } from "@/lib/motion";
import type { QuickActionType } from "./quick-action-dock";

export interface DesktopSidebarProps {
  onOpenQuickActions: () => void;
  onDirectAction: (action: QuickActionType) => void;
}

interface SidebarNavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const SIDEBAR_ITEMS: SidebarNavItem[] = [
  { label: "Dashboard", href: "/", icon: LayoutGrid },
  { label: "Food Log", href: "/log", icon: Apple },
  { label: "Trends", href: "/trends", icon: TrendingUp },
  { label: "Recipes", href: "/recipes", icon: UtensilsCrossed },
  { label: "Settings", href: "/settings", icon: Settings },
];

export function DesktopSidebar({
  onOpenQuickActions,
  onDirectAction,
}: DesktopSidebarProps) {
  const pathname = usePathname() ?? "/";
  const setCommandPaletteOpen = useLoggerStore((s) => s.setCommandPaletteOpen);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener?.("change", update);
    return () => mq.removeEventListener?.("change", update);
  }, []);

  const isItemActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  if (!isDesktop) {
    return (
      <aside
        data-testid="desktop-sidebar"
        aria-hidden="true"
        className="hidden lg:flex lg:flex-col lg:w-[228px] lg:shrink-0 lg:sticky lg:top-3 lg:m-3 lg:h-[calc(100dvh-1.5rem)] border-r border-border"
      />
    );
  }

  return (
    <aside
      data-testid="desktop-sidebar"
      aria-label="Primary Navigation"
      style={{ viewTransitionName: "desktop-sidebar" }}
      className="hidden lg:flex lg:flex-col lg:w-[228px] lg:shrink-0 lg:sticky lg:top-3 lg:m-3 lg:h-[calc(100dvh-1.5rem)] border-r border-border pr-4 pl-1 py-3 justify-between gap-5"
    >
      <div className="space-y-5">
        {/* Brand */}
        <Link
          href="/"
          onClick={() => triggerHaptic(6)}
          aria-label="Fitfood dashboard"
          className="flex items-center px-2 py-1.5 rounded-md"
        >
          <FitfoodLogo size={34} />
        </Link>

        {/* Primary Log & Search Controls */}
        <div className="space-y-2.5">
          <motion.button
            type="button"
            onClick={() => {
              triggerHaptic(10);
              onOpenQuickActions();
            }}
            whileTap={{ scale: 0.96 }}
            transition={SPRING_SNAPPY}
            aria-label="Open quick actions"
            className="w-full h-11 px-4 rounded-md bib-surface text-sm font-semibold flex items-center justify-center gap-2 focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <Plus className="w-4 h-4 stroke-[2.75]" aria-hidden="true" />
            <span>Log Food</span>
          </motion.button>

          <motion.button
            type="button"
            onClick={() => {
              triggerHaptic(8);
              onDirectAction("search");
            }}
            whileTap={{ scale: 0.98 }}
            transition={SPRING_SNAPPY}
            aria-label="Search for a food"
            className="w-full h-10 px-3 rounded-md liquid-input-well text-muted-foreground hover:text-foreground text-sm flex items-center gap-2 transition-colors"
          >
            <Search className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="flex-1 text-left truncate font-medium">Search foods</span>
            <kbd
              onClick={(e) => {
                e.stopPropagation();
                triggerHaptic(6);
                setCommandPaletteOpen(true);
              }}
              className="px-1.5 py-0.5 rounded-sm border border-border text-xs font-medium text-muted-foreground"
            >
              ⌘K
            </kbd>
          </motion.button>

          <div className="grid grid-cols-2 gap-1.5">
            <motion.button
              type="button"
              onClick={() => {
                triggerHaptic(8);
                onDirectAction("barcode");
              }}
              whileTap={{ scale: 0.96 }}
              transition={SPRING_SNAPPY}
              aria-label="Open barcode camera"
              className="h-9 px-2.5 rounded-full liquid-pill-glass text-muted-foreground hover:text-foreground text-xs font-medium flex items-center justify-center gap-1.5"
            >
              <ScanBarcode className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Barcode</span>
            </motion.button>
            <motion.button
              type="button"
              onClick={() => {
                triggerHaptic(8);
                onDirectAction("ai-scan");
              }}
              whileTap={{ scale: 0.96 }}
              transition={SPRING_SNAPPY}
              aria-label="Open photo scanner"
              className="h-9 px-2.5 rounded-full liquid-pill-glass text-foreground text-xs font-semibold flex items-center justify-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>AI Scan</span>
            </motion.button>
          </div>
        </div>

        {/* Navigation Links with Shared-Element Gliding Active Pill */}
        <nav aria-label="Sidebar Navigation" className="space-y-1">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isItemActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => triggerHaptic(6)}
                aria-current={active ? "page" : undefined}
                className={`relative tactile-press flex items-center gap-2.5 px-3.5 py-2.5 rounded-md text-sm transition-colors ${
                  active
                    ? "text-foreground font-semibold"
                    : "text-muted-foreground hover:text-foreground hover:bg-surface-sub font-medium"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="desktop-sidebar-active-pill"
                    transition={SPRING_PILL}
                    aria-hidden="true"
                    className="absolute left-0 top-1.5 bottom-1.5 w-[3px] bg-foreground"
                  />
                )}
                <Icon
                  aria-hidden="true"
                  className={`relative z-10 w-[18px] h-[18px] shrink-0 transition-transform duration-200 ${
                    active ? "stroke-[2.25]" : "stroke-[1.75]"
                  }`}
                />
                <span className="relative z-10 truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Command Palette Shortcut Footer */}
      <motion.button
        type="button"
        onClick={() => {
          triggerHaptic(6);
          setCommandPaletteOpen(true);
        }}
        whileTap={{ scale: 0.96 }}
        transition={SPRING_SNAPPY}
        className="w-full px-3.5 py-2 rounded-md border border-border text-xs text-muted-foreground hover:text-foreground flex items-center justify-between"
      >
        <span>Command Menu</span>
        <span className="text-xs font-medium">⌘K</span>
      </motion.button>
    </aside>
  );
}
