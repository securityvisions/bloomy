"use client";

import { Coffee, Compass, Plus, Stamp as StampIcon, Store } from "lucide-react";

export type PrimaryTab = "home" | "coffees" | "cafes" | "stamps";

export function BloomyMark({
  size = 28,
  color = "#E61919",
  holeColor = "#F6F3EC",
}: {
  readonly size?: number;
  readonly color?: string;
  readonly holeColor?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="-24 -24 48 48"
      aria-label="نشان بلومی"
      className="shrink-0"
    >
      <circle cx="0" cy="-9.5" r="11.5" fill={color} />
      <circle cx="9.5" cy="0" r="11.5" fill={color} />
      <circle cx="0" cy="9.5" r="11.5" fill={color} />
      <circle cx="-9.5" cy="0" r="11.5" fill={color} />
      <path
        d="M 0 -7.5 Q 1.5 -1.5 7.5 0 Q 1.5 1.5 0 7.5 Q -1.5 1.5 -7.5 0 Q -1.5 -1.5 0 -7.5 Z"
        fill={holeColor}
      />
    </svg>
  );
}

export function FloatingMatteDock({
  activeTab,
  onSelectTab,
  onOpenStoryStudio,
  stampCount,
}: {
  readonly activeTab: PrimaryTab;
  readonly onSelectTab: (tab: PrimaryTab) => void;
  readonly onOpenStoryStudio: () => void;
  readonly stampCount: number;
}) {
  const navButtonClass = (active: boolean) =>
    `flex flex-col items-center justify-center gap-1 rounded-2xl px-3 py-2 transition-colors ${
      active ? "text-ink font-bold" : "text-ink-muted hover:text-ink"
    }`;

  return (
    <nav
      aria-label="ناوبری اصلی بلومی"
      className="fixed bottom-4 left-1/2 z-40 w-[calc(100%-24px)] max-w-[408px] -translate-x-1/2"
    >
      <div className="grid grid-cols-5 items-center rounded-[26px] bg-paper-tone px-2 py-2 shadow-[0_12px_32px_rgba(23,22,21,0.12)] ring-1 ring-ink/8">
        <button
          type="button"
          onClick={() => onSelectTab("home")}
          className={navButtonClass(activeTab === "home")}
        >
          <Compass className="h-5 w-5" strokeWidth={activeTab === "home" ? 2.4 : 1.9} />
          <span className="text-[11px]">ذائقه</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab("coffees")}
          className={navButtonClass(activeTab === "coffees")}
        >
          <Coffee className="h-5 w-5" strokeWidth={activeTab === "coffees" ? 2.4 : 1.9} />
          <span className="text-[11px]">قهوه‌ها</span>
        </button>

        <div className="flex justify-center">
          <button
            type="button"
            onClick={onOpenStoryStudio}
            aria-label="ساخت استوری قهوه"
            className="flex h-13 w-13 -translate-y-1.5 items-center justify-center rounded-full bg-red text-paper shadow-[0_8px_20px_rgba(230,25,25,0.34)] transition-transform active:scale-95"
          >
            <Plus className="h-6 w-6" strokeWidth={2.6} />
          </button>
        </div>

        <button
          type="button"
          onClick={() => onSelectTab("cafes")}
          className={navButtonClass(activeTab === "cafes")}
        >
          <Store className="h-5 w-5" strokeWidth={activeTab === "cafes" ? 2.4 : 1.9} />
          <span className="text-[11px]">کافه‌ها</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab("stamps")}
          className={`${navButtonClass(activeTab === "stamps")} relative`}
        >
          <StampIcon className="h-5 w-5" strokeWidth={activeTab === "stamps" ? 2.4 : 1.9} />
          <span className="text-[11px]">تمبرها</span>
          {stampCount > 0 && (
            <span className="absolute top-1 left-2.5 h-2 w-2 rounded-full bg-red" />
          )}
        </button>
      </div>
    </nav>
  );
}
