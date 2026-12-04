"use client";

import { useState } from "react";
import {
  Activity,
  BookOpen,
  Calendar,
  Check,
  Flame,
  Moon,
  Plus,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
  Stamp as StampIcon,
  Trash2,
} from "lucide-react";
import {
  BREW_METHOD_LABELS_FA,
  DRINK_CATALOG,
  FLAVOR_FAMILY_LABELS_FA,
  formatToman,
  toPersianDigits,
} from "@/domain/persian";
import type {
  BrewMethod,
  DrinkKind,
  FlavorFamily,
  PalateScale,
  TasteQuizAnswers,
} from "@/domain/types";
import type { BloomyBootstrapSnapshot } from "@/service/bloomy-service";
import { BloomyMark } from "./BloomyMark";

type HomeSection = "match" | "quiz" | "caffeine" | "calendar";

const BREW_CHOICES: readonly BrewMethod[] = [
  "v60",
  "espresso",
  "aeropress",
  "chemex",
  "french_press",
  "moka_pot",
  "cold_brew",
];

const FLAVOR_CHOICES: readonly {
  readonly id: FlavorFamily;
  readonly img: string;
}[] = [
  { id: "citrus", img: "/media/note_citrus_cut.png" },
  { id: "berry", img: "/media/note_berry_cut.png" },
  { id: "floral", img: "/media/note_floral_cut.png" },
  { id: "chocolate", img: "/media/note_chocolate_cut.png" },
  { id: "caramel", img: "/media/note_caramel_cut.png" },
  { id: "nutty", img: "/media/note_nutty_cut.png" },
];

const DRINK_KINDS: readonly DrinkKind[] = [
  "v60",
  "espresso",
  "latte",
  "iced_brew",
  "matcha",
  "cold_brew",
];

export function HomeHub({
  snapshot,
  initialSection,
  onSubmitQuiz,
  onLogDrink,
  onDeleteDrink,
  onUpdateCaffeineSettings,
  onToggleStamp,
  onOpenMagazine,
  onOpenAdvancedB2B,
  onOpenStoryWithCoffee,
}: {
  readonly snapshot: BloomyBootstrapSnapshot;
  readonly initialSection?: HomeSection;
  readonly onSubmitQuiz: (answers: TasteQuizAnswers) => Promise<void>;
  readonly onLogDrink: (input: {
    drinkKind: DrinkKind;
    coffeeLotId?: string;
    cafeId?: string;
    consumedAtIso?: string;
  }) => Promise<void>;
  readonly onDeleteDrink: (logId: string) => Promise<void>;
  readonly onUpdateCaffeineSettings: (patch: {
    caffeineHalfLifeHours?: number;
    bedtimeHour?: number;
  }) => Promise<void>;
  readonly onToggleStamp: (targetKind: "coffee_lot" | "cafe", targetId: string) => Promise<void>;
  readonly onOpenMagazine: () => void;
  readonly onOpenAdvancedB2B: () => void;
  readonly onOpenStoryWithCoffee: (coffeeLotId: string) => void;
}) {
  const [section, setSection] = useState<HomeSection>(
    initialSection ?? (snapshot.taster.palateProfile ? "match" : "quiz"),
  );
  const [submitting, setSubmitting] = useState(false);

  // TasteQuiz state
  const [brewMethod, setBrewMethod] = useState<BrewMethod>(
    snapshot.taster.palateProfile?.preferredBrewMethod ?? "v60",
  );
  const [acidity, setAcidity] = useState<PalateScale>(
    snapshot.taster.palateProfile?.acidity ?? 4,
  );
  const [body, setBody] = useState<PalateScale>(
    snapshot.taster.palateProfile?.body ?? 2,
  );
  const [roast, setRoast] = useState<PalateScale>(
    snapshot.taster.palateProfile?.roastIntensity ?? 2,
  );
  const [logCoffeeId, setLogCoffeeId] = useState<string>("");
  const [logCafeId, setLogCafeId] = useState<string>("");
  const [logHoursAgo, setLogHoursAgo] = useState<number>(0);
  const [flavors, setFlavors] = useState<FlavorFamily[]>(
    snapshot.taster.palateProfile?.flavorFamilies
      ? [...snapshot.taster.palateProfile.flavorFamilies]
      : ["citrus", "floral"],
  );
  const [milkHabit, setMilkHabit] = useState<"black" | "sometimes_milk" | "milk_forward">(
    snapshot.taster.palateProfile?.milkHabit ?? "black",
  );

  const topMatch = snapshot.coffeeMatches[0];
  const isStamped = (kind: "coffee_lot" | "cafe", id: string) =>
    snapshot.stamps.some((s) => s.targetKind === kind && s.targetId === id);

  function toggleFlavor(family: FlavorFamily) {
    setFlavors((prev) => {
      if (prev.includes(family)) {
        return prev.length > 1 ? prev.filter((f) => f !== family) : prev;
      }
      if (prev.length >= 3) return [...prev.slice(1), family];
      return [...prev, family];
    });
  }

  async function handleQuizSave() {
    setSubmitting(true);
    try {
      await onSubmitQuiz({
        preferredBrewMethod: brewMethod,
        acidityPreference: acidity,
        bodyPreference: body,
        roastPreference: roast,
        preferredFlavorFamilies: flavors,
        milkHabit,
      });
      setSection("match");
    } finally {
      setSubmitting(false);
    }
  }

  // Caffeine curve SVG polyline coordinates
  const curvePoints = snapshot.caffeineCurve.points;
  const maxCurveMg = Math.max(120, ...curvePoints.map((p) => p.activeMg));
  const svgW = 340;
  const svgH = 136;
  const padX = 16;
  const padY = 16;
  const plotW = svgW - padX * 2;
  const plotH = svgH - padY * 2;
  const thresholdY =
    padY + plotH - (Math.min(snapshot.caffeineCurve.sleepThresholdMg, maxCurveMg) / maxCurveMg) * plotH;

  const polylinePts = curvePoints
    .map((pt, i) => {
      const x = padX + (i / Math.max(1, curvePoints.length - 1)) * plotW;
      const y = padY + plotH - (pt.activeMg / maxCurveMg) * plotH;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  const areaPath =
    curvePoints.length > 0
      ? `M ${padX},${padY + plotH} L ${polylinePts.replace(/ /g, " L ")} L ${padX + plotW},${padY + plotH} Z`
      : "";

  // Group current-month drinks by day of month for calendar
  const nowDate = new Date();
  const currentYear = nowDate.getUTCFullYear();
  const currentMonth = nowDate.getUTCMonth();
  const persianMonthTitle = (() => {
    try {
      return new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
        month: "long",
        year: "numeric",
      }).format(nowDate);
    } catch {
      return "ماه جاری";
    }
  })();

  const dayCounts = new Map<number, DrinkKind>();
  let currentMonthLogCount = 0;
  for (const log of snapshot.drinkLogs) {
    const d = new Date(log.consumedAtIso);
    if (d.getUTCFullYear() !== currentYear || d.getUTCMonth() !== currentMonth) continue;
    currentMonthLogCount += 1;
    const day = d.getUTCDate();
    if (!dayCounts.has(day)) {
      dayCounts.set(day, log.drinkKind);
    }
  }
  const todayDay = nowDate.getUTCDate();

  function buildConsumedAtIso(hoursAgo: number): string {
    return new Date(Date.now() - hoursAgo * 3_600_000).toISOString();
  }

  return (
    <div className="space-y-5 pb-28">
      {/* Top Editorial Header */}
      <header className="flex items-center justify-between pt-2">
        <div className="flex items-center gap-2.5">
          <BloomyMark size={28} />
          <div>
            <p className="text-[11px] font-semibold text-ink-muted">همراه قهوه تخصصی</p>
            <h1 className="text-lg font-black leading-tight text-ink">
              سلام {snapshot.taster.displayName}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenMagazine}
            className="flex items-center gap-1.5 rounded-full bg-paper-tone px-3 py-1.5 text-xs font-bold text-ink transition hover:bg-paper-deep"
          >
            <BookOpen className="h-3.5 w-3.5 text-red" />
            <span>مجله</span>
          </button>
          <button
            type="button"
            onClick={onOpenAdvancedB2B}
            className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition ${
              snapshot.taster.advancedModeEnabled
                ? "bg-charcoal text-paper"
                : "bg-paper-tone text-ink-muted hover:text-ink"
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>حرفه‌ای</span>
          </button>
        </div>
      </header>

      {/* Matte Sub-navigation pills */}
      <div className="grid grid-cols-4 gap-1.5 rounded-2xl bg-paper-tone p-1.5">
        {(
          [
            { id: "match", label: "پیشنهاد من", icon: Sparkles },
            { id: "quiz", label: "ذائقه‌سنج", icon: RefreshCw },
            { id: "caffeine", label: "کافئین", icon: Activity },
            { id: "calendar", label: "تقویم", icon: Calendar },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = section === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSection(tab.id)}
              className={`flex flex-col items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-bold transition ${
                active ? "bg-ink text-paper" : "text-ink-muted hover:text-ink"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* SECTION 1: TOP COFFEE & CAFE MATCH */}
      {section === "match" && topMatch && (
        <div className="space-y-4">
          {snapshot.taster.palateProfile && (
            <div className="flex items-center justify-between rounded-2xl bg-paper-tone px-4 py-3">
              <div>
                <p className="text-[11px] font-bold text-red">تیپ ذائقه تو</p>
                <p className="text-sm font-black text-ink">
                  {snapshot.taster.palateProfile.archetypeTitleFa}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSection("quiz")}
                className="rounded-full bg-paper px-3 py-1.5 text-[11px] font-bold text-ink-muted hover:text-ink"
              >
                آزمون مجدد
              </button>
            </div>
          )}

          {/* Hero Match Card */}
          <article className="overflow-hidden rounded-[28px] bg-charcoal text-paper">
            <div className="relative h-52 overflow-hidden">
              <img
                src={topMatch.coffeeLot.imageUrl}
                alt={topMatch.coffeeLot.nameFa}
                className="h-full w-full object-cover opacity-80"
              />
              <img
                src={topMatch.coffeeLot.botanicalCutoutUrl}
                alt=""
                className="pointer-events-none absolute -bottom-2 left-4 h-24 w-24 object-contain"
              />
              <div className="absolute top-4 right-4 rounded-full bg-red px-3.5 py-1 text-xs font-black text-paper">
                تطابق {toPersianDigits(topMatch.matchPercent)}٪
              </div>
              <button
                type="button"
                onClick={() => onToggleStamp("coffee_lot", topMatch.coffeeLot.id)}
                className={`absolute top-4 left-4 flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition ${
                  isStamped("coffee_lot", topMatch.coffeeLot.id)
                    ? "bg-red text-paper"
                    : "bg-paper text-ink"
                }`}
              >
                <StampIcon className="h-3.5 w-3.5" />
                <span>
                  {isStamped("coffee_lot", topMatch.coffeeLot.id) ? "تمبر شد" : "چسباندن تمبر"}
                </span>
              </button>
            </div>

            <div className="space-y-3 p-5">
              <div>
                <p className="text-xs font-semibold text-paper/65">
                  {topMatch.roastery.nameFa} · {topMatch.roastery.cityFa}
                </p>
                <h2 className="mt-1 text-2xl font-black">{topMatch.coffeeLot.nameFa}</h2>
                <p className="mt-1.5 text-xs leading-6 text-paper/80">{topMatch.rationaleFa}</p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {topMatch.coffeeLot.tastingNotesFa.map((note) => (
                  <span
                    key={note}
                    className="rounded-full bg-charcoal-tone px-3 py-1 text-[11px] font-semibold text-paper/90"
                  >
                    {note}
                  </span>
                ))}
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-sm font-extrabold text-paper">
                  {formatToman(topMatch.coffeeLot.priceToman250g)}{" "}
                  <span className="text-[11px] font-normal text-paper/60">/ ۲۵۰ گرم</span>
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onLogDrink({ drinkKind: "v60", coffeeLotId: topMatch.coffeeLot.id })
                    }
                    className="rounded-xl bg-paper px-3.5 py-2 text-xs font-extrabold text-ink transition active:scale-95"
                  >
                    ثبت فنجان
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenStoryWithCoffee(topMatch.coffeeLot.id)}
                    className="rounded-xl bg-red px-3.5 py-2 text-xs font-extrabold text-paper transition active:scale-95"
                  >
                    استوری کن
                  </button>
                </div>
              </div>
            </div>
          </article>

          {/* Secondary Coffee Matches */}
          <div className="space-y-2.5">
            <h3 className="text-sm font-black text-ink">دیگر انتخاب‌های نزدیک به ذائقه تو</h3>
            {snapshot.coffeeMatches.slice(1, 4).map((item) => (
              <div
                key={item.coffeeLot.id}
                className="flex items-center gap-3.5 rounded-2xl bg-paper-tone p-3.5"
              >
                <img
                  src={item.coffeeLot.cupCutoutUrl}
                  alt={item.coffeeLot.nameFa}
                  className="h-14 w-14 shrink-0 rounded-xl bg-paper p-1.5 object-contain"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-extrabold text-ink">
                      {item.coffeeLot.nameFa}
                    </p>
                    <span className="shrink-0 rounded-full bg-paper-blush px-2.5 py-0.5 text-[11px] font-black text-red">
                      {toPersianDigits(item.matchPercent)}٪
                    </span>
                  </div>
                  <p className="text-xs text-ink-muted">
                    {item.roastery.nameFa} · {item.coffeeLot.tastingNotesFa.slice(0, 2).join("، ")}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleStamp("coffee_lot", item.coffeeLot.id)}
                  aria-label="تمبر کردن قهوه"
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition ${
                    isStamped("coffee_lot", item.coffeeLot.id)
                      ? "bg-red text-paper"
                      : "bg-paper text-ink-muted hover:text-ink"
                  }`}
                >
                  <StampIcon className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Top Cafe Match */}
          {snapshot.cafeMatches[0] && (
            <div className="rounded-2xl bg-paper-tone p-4">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-red">کافه پیشنهادی بر اساس ذائقه‌ات</p>
                <span className="text-xs font-black text-ink">
                  {toPersianDigits(snapshot.cafeMatches[0].matchPercent)}٪ تطابق
                </span>
              </div>
              <p className="mt-1 text-base font-black text-ink">
                {snapshot.cafeMatches[0].cafe.nameFa}
              </p>
              <p className="mt-1 text-xs leading-6 text-ink-muted">
                {snapshot.cafeMatches[0].rationaleFa}
              </p>
            </div>
          )}
        </div>
      )}

      {/* SECTION 2: SCA TASTE QUIZ */}
      {section === "quiz" && (
        <div className="space-y-5 rounded-[28px] bg-paper-tone p-5">
          <div>
            <p className="text-xs font-bold text-red">آزمون استاندارد SCA · ۵ سؤال کوتاه</p>
            <h2 className="mt-1 text-xl font-black text-ink">ذائقه‌ات را دقیق بشناس</h2>
          </div>

          {/* 1. Preferred Brew Method */}
          <div className="space-y-2">
            <label className="text-xs font-extrabold text-ink">۱. بیشتر چطور قهوه می‌نوشی؟</label>
            <div className="flex flex-wrap gap-2">
              {BREW_CHOICES.map((method) => (
                <button
                  key={method}
                  type="button"
                  onClick={() => setBrewMethod(method)}
                  className={`rounded-xl px-3 py-2 text-xs font-bold transition ${
                    brewMethod === method
                      ? "bg-ink text-paper"
                      : "bg-paper text-ink-muted hover:text-ink"
                  }`}
                >
                  {BREW_METHOD_LABELS_FA[method]}
                </button>
              ))}
            </div>
          </div>

          {/* 2. Flavor Families */}
          <div className="space-y-2">
            <label className="text-xs font-extrabold text-ink">
              ۲. کدام نت‌های طعمی برایت جذاب‌ترند؟ (تا ۳ مورد)
            </label>
            <div className="grid grid-cols-3 gap-2">
              {FLAVOR_CHOICES.map((item) => {
                const selected = flavors.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleFlavor(item.id)}
                    className={`flex flex-col items-center gap-1.5 rounded-2xl p-3 text-center transition ${
                      selected
                        ? "bg-ink text-paper ring-2 ring-red"
                        : "bg-paper text-ink hover:bg-paper-deep"
                    }`}
                  >
                    <img src={item.img} alt="" className="h-10 w-10 object-contain" />
                    <span className="text-[11px] font-bold">
                      {FLAVOR_FAMILY_LABELS_FA[item.id]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Acidity, Body, Roast Sliders */}
          <div className="space-y-3 rounded-2xl bg-paper p-4">
            {[
              {
                label: "۳. اسیدیته و طراوت میوه‌ای",
                low: "کم و ملایم",
                high: "روشن و میوه‌ای",
                value: acidity,
                onChange: (v: number) => setAcidity(v as 1 | 2 | 3 | 4 | 5),
              },
              {
                label: "۴. بادی و غلظت فنجان",
                low: "سبک و چای‌گونه",
                high: "غلیظ و مخملی",
                value: body,
                onChange: (v: number) => setBody(v as 1 | 2 | 3 | 4 | 5),
              },
              {
                label: "۵. درجه برشته‌کاری (رُست)",
                low: "لایت",
                high: "مدیوم‌دارک",
                value: roast,
                onChange: (v: number) => setRoast(v as 1 | 2 | 3 | 4 | 5),
              },
            ].map((slider) => (
              <div key={slider.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold text-ink">
                  <span>{slider.label}</span>
                  <span className="text-red">{toPersianDigits(slider.value)} از ۵</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={5}
                  step={1}
                  value={slider.value}
                  onChange={(e) => slider.onChange(Number(e.target.value))}
                  className="w-full accent-red"
                />
                <div className="flex justify-between text-[10px] text-ink-muted">
                  <span>{slider.low}</span>
                  <span>{slider.high}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Milk habit */}
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: "black", label: "خالص (سیاه)" },
                { id: "sometimes_milk", label: "گاهی با شیر" },
                { id: "milk_forward", label: "عاشق لاته و شیر" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setMilkHabit(opt.id)}
                className={`rounded-xl py-2.5 text-[11px] font-bold transition ${
                  milkHabit === opt.id ? "bg-red text-paper" : "bg-paper text-ink-muted"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={handleQuizSave}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-ink py-4 text-sm font-black text-paper transition active:scale-[0.99] disabled:opacity-60"
          >
            <Check className="h-4 w-4" />
            <span>{submitting ? "در حال تحلیل ذائقه..." : "نمایش قهوه و کافه مناسب من"}</span>
          </button>
        </div>
      )}

      {/* SECTION 3: CAFFEINE HALF-LIFE CURVE */}
      {section === "caffeine" && (
        <div className="space-y-4">
          <div className="rounded-[28px] bg-charcoal p-5 text-paper">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold text-paper/65">کافئین فعال در بدن هم‌اکنون</p>
                <p className="mt-1 text-4xl font-black">
                  {toPersianDigits(snapshot.caffeineCurve.activeMg)}{" "}
                  <span className="text-base font-semibold text-paper/70">میلی‌گرم</span>
                </p>
              </div>
              <div
                className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-extrabold ${
                  snapshot.caffeineCurve.sleepSafeNow
                    ? "bg-paper text-ink"
                    : "bg-red text-paper"
                }`}
              >
                <Moon className="h-3.5 w-3.5" />
                <span>
                  {snapshot.caffeineCurve.sleepSafeNow ? "خواب امشب امن است" : "اثر روی خواب شب"}
                </span>
              </div>
            </div>

            {/* Exponential Decay SVG Chart */}
            <div className="mt-4 rounded-2xl bg-charcoal-tone p-3">
              <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full overflow-visible">
                <defs>
                  <linearGradient id="caffGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#E61919" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#E61919" stopOpacity="0.02" />
                  </linearGradient>
                </defs>
                {/* Sleep safety threshold line */}
                <line
                  x1={padX}
                  x2={padX + plotW}
                  y1={thresholdY}
                  y2={thresholdY}
                  stroke="#F6F3EC"
                  strokeOpacity="0.32"
                  strokeDasharray="4 4"
                />
                {areaPath && <path d={areaPath} fill="url(#caffGrad)" />}
                {polylinePts && (
                  <polyline
                    fill="none"
                    stroke="#E61919"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={polylinePts}
                  />
                )}
              </svg>
              <div className="mt-1 flex justify-between px-2 text-[10px] text-paper/55">
                <span>الان</span>
                <span>+{toPersianDigits(6)} ساعت</span>
                <span>+{toPersianDigits(12)} ساعت</span>
                <span>+{toPersianDigits(24)} ساعت</span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl bg-charcoal-tone p-3">
                <p className="text-paper/60">
                  باقیمانده ساعت خواب ({toPersianDigits(snapshot.taster.bedtimeHour)}:۰۰)
                </p>
                <p className="mt-1 text-base font-black text-paper">
                  {toPersianDigits(snapshot.caffeineCurve.bedtimeResidualMg)} میلی‌گرم
                </p>
              </div>
              <div className="rounded-xl bg-charcoal-tone p-3">
                <p className="text-paper/60">سقف مجاز فنجان بعدی</p>
                <p className="mt-1 text-base font-black text-red">
                  {toPersianDigits(snapshot.caffeineCurve.safeAdditionalCupMg)} میلی‌گرم
                </p>
              </div>
            </div>

            {/* Milestones */}
            <div className="mt-3 grid grid-cols-3 gap-2">
              {snapshot.caffeineCurve.milestones.map((m) => (
                <div key={m.fractionLabelFa} className="rounded-xl bg-paper/8 px-2.5 py-2 text-center">
                  <p className="text-[10px] text-paper/65">{m.fractionLabelFa}</p>
                  <p className="mt-0.5 text-xs font-extrabold">{toPersianDigits(m.targetMg)} mg</p>
                  <p className="text-[10px] text-paper/55">تا {m.timeLabelFa}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Drink Logger with optional CoffeeLot, Cafe, and time consumed */}
          <div className="space-y-3 rounded-2xl bg-paper-tone p-4">
            <p className="text-xs font-extrabold text-ink">ثبت نوشیدنی در نمودار کافئین</p>
            <div className="grid grid-cols-3 gap-2 text-[11px]">
              <select
                value={logHoursAgo}
                onChange={(e) => setLogHoursAgo(Number(e.target.value))}
                aria-label="زمان مصرف"
                className="rounded-xl bg-paper px-2 py-2 font-bold text-ink"
              >
                <option value={0}>هم‌اکنون</option>
                <option value={1}>{toPersianDigits(1)} ساعت پیش</option>
                <option value={2}>{toPersianDigits(2)} ساعت پیش</option>
                <option value={4}>{toPersianDigits(4)} ساعت پیش</option>
                <option value={6}>{toPersianDigits(6)} ساعت پیش</option>
              </select>
              <select
                value={logCoffeeId}
                onChange={(e) => setLogCoffeeId(e.target.value)}
                aria-label="دانه اختیاری"
                className="rounded-xl bg-paper px-2 py-2 font-bold text-ink"
              >
                <option value="">دانه (اختیاری)</option>
                {snapshot.coffeeLots.map((lot) => (
                  <option key={lot.id} value={lot.id}>
                    {lot.nameFa}
                  </option>
                ))}
              </select>
              <select
                value={logCafeId}
                onChange={(e) => setLogCafeId(e.target.value)}
                aria-label="کافه اختیاری"
                className="rounded-xl bg-paper px-2 py-2 font-bold text-ink"
              >
                <option value="">کافه (اختیاری)</option>
                {snapshot.cafes.map((cafe) => (
                  <option key={cafe.id} value={cafe.id}>
                    {cafe.nameFa}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {DRINK_KINDS.map((kind) => {
                const info = DRINK_CATALOG[kind];
                return (
                  <button
                    key={kind}
                    type="button"
                    onClick={() =>
                      onLogDrink({
                        drinkKind: kind,
                        coffeeLotId: logCoffeeId || undefined,
                        cafeId: logCafeId || undefined,
                        consumedAtIso: buildConsumedAtIso(logHoursAgo),
                      })
                    }
                    className="flex flex-col items-center gap-1.5 rounded-2xl bg-paper p-3 text-center transition hover:bg-paper-deep active:scale-95"
                  >
                    <img src={info.imageUrl} alt={info.labelFa} className="h-10 w-10 object-contain" />
                    <span className="text-[11px] font-bold text-ink">{info.labelFa}</span>
                    <span className="text-[10px] text-ink-muted">
                      {toPersianDigits(info.defaultCaffeineMg)} mg
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Personal half-life & bedtime controls */}
          <div className="space-y-3 rounded-2xl bg-paper-tone p-4">
            <p className="text-xs font-extrabold text-ink">تنظیم نیمه‌عمر بدن و ساعت خواب</p>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-paper p-3">
                <div className="flex justify-between text-[11px] font-bold">
                  <span>نیمه‌عمر بدن</span>
                  <span className="text-red">
                    {toPersianDigits(snapshot.taster.caffeineHalfLifeHours)} ساعت
                  </span>
                </div>
                <input
                  type="range"
                  min={3}
                  max={8}
                  step={0.5}
                  value={snapshot.taster.caffeineHalfLifeHours}
                  onChange={(e) =>
                    onUpdateCaffeineSettings({ caffeineHalfLifeHours: Number(e.target.value) })
                  }
                  className="mt-2 w-full accent-red"
                />
              </div>
              <div className="rounded-xl bg-paper p-3">
                <div className="flex justify-between text-[11px] font-bold">
                  <span>ساعت خواب</span>
                  <span className="text-red">
                    {toPersianDigits(String(snapshot.taster.bedtimeHour).padStart(2, "0"))}:۰۰
                  </span>
                </div>
                <select
                  value={snapshot.taster.bedtimeHour}
                  onChange={(e) =>
                    onUpdateCaffeineSettings({ bedtimeHour: Number(e.target.value) })
                  }
                  aria-label="ساعت خواب"
                  className="mt-2 w-full rounded-lg bg-paper-tone px-2 py-1 text-xs font-bold text-ink"
                >
                  {[20, 21, 22, 23, 0, 1, 2, 3].map((h) => (
                    <option key={h} value={h}>
                      ساعت {toPersianDigits(String(h).padStart(2, "0"))}:۰۰
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 4: MONTHLY DRINK CALENDAR */}
      {section === "calendar" && (
        <div className="space-y-4">
          <div className="rounded-[28px] bg-paper-tone p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-red">تقویم فنجان‌های {persianMonthTitle}</p>
                <h2 className="text-lg font-black text-ink">
                  {toPersianDigits(currentMonthLogCount)} فنجان ثبت‌شده
                </h2>
              </div>
              <div className="flex items-center gap-1.5 rounded-full bg-paper px-3 py-1.5 text-xs font-extrabold text-ink">
                <Flame className="h-4 w-4 text-red" />
                <span>{toPersianDigits(dayCounts.size)} روز فعال</span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-5 gap-2">
              {Array.from({ length: 30 }, (_, idx) => {
                const day = idx + 1;
                const drinkKind = dayCounts.get(day);
                const isToday = day === todayDay;
                return (
                  <div
                    key={day}
                    className={`flex h-16 flex-col items-center justify-between rounded-2xl p-2 ${
                      isToday
                        ? "bg-ink text-paper ring-2 ring-red"
                        : drinkKind
                          ? "bg-paper text-ink"
                          : "bg-paper/55 text-ink-faint"
                    }`}
                  >
                    <span className="text-[10px] font-bold">{toPersianDigits(day)}</span>
                    {drinkKind ? (
                      <img
                        src={DRINK_CATALOG[drinkKind].imageUrl}
                        alt=""
                        className="h-8 w-8 object-contain"
                      />
                    ) : (
                      <span className="h-1.5 w-1.5 rounded-full bg-ink/15" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent Drink Logs */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-ink">تاریخچه نوشیدنی‌ها</h3>
              <button
                type="button"
                onClick={() => onLogDrink({ drinkKind: "v60" })}
                className="flex items-center gap-1 rounded-full bg-red px-3 py-1 text-xs font-bold text-paper"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>ثبت سریع V60</span>
              </button>
            </div>
            {snapshot.drinkLogs.length === 0 ? (
              <p className="rounded-2xl bg-paper-tone p-4 text-center text-xs text-ink-muted">
                هنوز فنجانی ثبت نکردی — اولین قهوه‌ات را از بالا ثبت کن تا تقویم و نمودار کافئین زنده شوند.
              </p>
            ) : (
              snapshot.drinkLogs.slice(0, 8).map((log) => (
                <div
                  key={log.id}
                  className="flex items-center justify-between rounded-2xl bg-paper-tone px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={DRINK_CATALOG[log.drinkKind].imageUrl}
                      alt=""
                      className="h-10 w-10 rounded-xl bg-paper p-1 object-contain"
                    />
                    <div>
                      <p className="text-sm font-bold text-ink">{log.labelFa}</p>
                      <p className="text-[11px] text-ink-muted">
                        {toPersianDigits(log.caffeineMg)} میلی‌گرم کافئین
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteDrink(log.id)}
                    aria-label="حذف نوشیدنی"
                    className="rounded-xl p-2 text-ink-muted hover:bg-paper hover:text-red"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
