"use client";

import { useEffect, useState } from "react";
import {
  Check,
  Copy,
  Pause,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Search,
  Stamp as StampIcon,
  ThumbsDown,
  ThumbsUp,
  Timer,
  Trash2,
} from "lucide-react";
import {
  computeBrewMetrics,
  formatRecipeShareTextFa,
  type NewBrewRecipeInput,
} from "@/domain/brew-recipe-engine";
import {
  BREW_METHOD_LABELS_FA,
  FLAVOR_FAMILY_LABELS_FA,
  ROAST_LEVEL_LABELS_FA,
  formatDurationPersian,
  formatToman,
  toPersianDigits,
} from "@/domain/persian";
import type { BrewMethod, BrewPourStep, BrewRecipe, FlavorFamily, RoastLevel } from "@/domain/types";
import type { BloomyBootstrapSnapshot } from "@/service/bloomy-service";

export function CoffeeCatalogView({
  snapshot,
  initialSubTab = "lots",
  initialRecipeId,
  onToggleStamp,
  onSubmitReview,
  onSaveRecipe,
  onUpdateRecipe,
  onOpenStoryWithCoffee,
}: {
  readonly snapshot: BloomyBootstrapSnapshot;
  readonly initialSubTab?: "lots" | "recipes";
  readonly initialRecipeId?: string;
  readonly onToggleStamp: (targetKind: "coffee_lot" | "cafe", targetId: string) => Promise<void>;
  readonly onSubmitReview: (
    targetKind: "cafe" | "roastery",
    targetId: string,
    sentiment: "positive" | "negative",
    noteFa?: string,
  ) => Promise<void>;
  readonly onSaveRecipe: (input: NewBrewRecipeInput) => Promise<void>;
  readonly onUpdateRecipe: (recipeId: string, input: NewBrewRecipeInput) => Promise<void>;
  readonly onOpenStoryWithCoffee: (coffeeLotId: string) => void;
}) {
  const [subTab, setSubTab] = useState<"lots" | "recipes">(initialSubTab);
  const [query, setQuery] = useState("");
  const [roastFilter, setRoastFilter] = useState<RoastLevel | "all">("all");
  const [methodFilter, setMethodFilter] = useState<BrewMethod | "all">("all");
  const [flavorFilter, setFlavorFilter] = useState<FlavorFamily | "all">("all");

  // Brew timer state
  const [activeRecipeId, setActiveRecipeId] = useState<string>(
    initialRecipeId ?? snapshot.brewRecipes[0]?.id ?? "",
  );
  const [elapsedSec, setElapsedSec] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showNewForm, setShowNewForm] = useState(false);
  const [editingRecipeId, setEditingRecipeId] = useState<string | null>(null);

  // Recipe form + custom pour schedule steps
  const [newTitle, setNewTitle] = useState("");
  const [newMethod, setNewMethod] = useState<BrewMethod>("v60");
  const [newDose, setNewDose] = useState(15);
  const [newWater, setNewWater] = useState(250);
  const [newGrind, setNewGrind] = useState("متوسط رو به ریز (۲۲ کلیک)");
  const [newTemp, setNewTemp] = useState(93);
  const [newSteps, setNewSteps] = useState<BrewPourStep[]>([
    { startSecond: 0, endSecond: 40, waterGrams: 45, labelFa: "بلومینگ و خیساندن" },
    { startSecond: 40, endSecond: 140, waterGrams: 205, labelFa: "ریزش یکنواخت اصلی" },
  ]);

  const activeRecipe: BrewRecipe | undefined =
    snapshot.brewRecipes.find((r) => r.id === activeRecipeId) ?? snapshot.brewRecipes[0];

  const activeMetrics = activeRecipe ? computeBrewMetrics(activeRecipe) : null;

  useEffect(() => {
    if (!timerRunning || !activeMetrics) return;
    const handle = setInterval(() => {
      setElapsedSec((prev) => {
        if (prev >= activeMetrics.totalSeconds) {
          setTimerRunning(false);
          return activeMetrics.totalSeconds;
        }
        return prev + 1;
      });
    }, 1000);
    return () => clearInterval(handle);
  }, [timerRunning, activeMetrics]);

  const roasteryById = new Map(snapshot.roasteries.map((r) => [r.id, r]));
  const isStamped = (id: string) =>
    snapshot.stamps.some((s) => s.targetKind === "coffee_lot" && s.targetId === id);

  const filteredLots = snapshot.coffeeLots.filter((lot) => {
    if (roastFilter !== "all" && lot.roastLevel !== roastFilter) return false;
    if (methodFilter !== "all" && !lot.recommendedMethods.includes(methodFilter)) return false;
    if (flavorFilter !== "all" && !lot.flavorFamilies.includes(flavorFilter)) return false;
    if (query.trim()) {
      const q = query.trim();
      const roastery = roasteryById.get(lot.roasteryId);
      const hay = `${lot.nameFa} ${lot.originFa} ${lot.tastingNotesFa.join(" ")} ${roastery?.nameFa ?? ""}`;
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  async function handleCopyRecipe(recipe: BrewRecipe) {
    const text = formatRecipeShareTextFa(recipe);
    await navigator.clipboard?.writeText(text).catch(() => undefined);
    setCopiedId(recipe.id);
    setTimeout(() => setCopiedId(null), 1800);
  }

  function startEditRecipe(recipe: BrewRecipe) {
    setEditingRecipeId(recipe.id);
    setNewTitle(recipe.titleFa);
    setNewMethod(recipe.brewMethod);
    setNewDose(recipe.doseGrams);
    setNewWater(recipe.waterGrams);
    setNewGrind(recipe.grindSizeFa);
    setNewTemp(recipe.waterTempCelsius);
    setNewSteps([...recipe.steps]);
    setShowNewForm(true);
  }

  function addPourStep() {
    const lastEnd = newSteps[newSteps.length - 1]?.endSecond ?? 0;
    setNewSteps((prev) => [
      ...prev,
      { startSecond: lastEnd, endSecond: lastEnd + 40, waterGrams: 60, labelFa: "مرحله ریزش" },
    ]);
  }

  async function handleCreateOrUpdateRecipe(e: React.FormEvent) {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const payload: NewBrewRecipeInput = {
      titleFa: newTitle.trim(),
      brewMethod: newMethod,
      doseGrams: newDose,
      waterGrams: newWater,
      grindSizeFa: newGrind,
      waterTempCelsius: newTemp,
      steps: newSteps,
    };
    if (editingRecipeId) {
      await onUpdateRecipe(editingRecipeId, payload);
    } else {
      await onSaveRecipe(payload);
    }
    setNewTitle("");
    setEditingRecipeId(null);
    setShowNewForm(false);
  }

  return (
    <div className="space-y-5 pb-28">
      <header className="pt-2">
        <p className="text-xs font-bold text-red">دیتابیس قهوه تخصصی ایران</p>
        <h1 className="text-2xl font-black text-ink">دانه‌ها، رستری‌ها و رسپی</h1>
      </header>

      <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-paper-tone p-1.5">
        <button
          type="button"
          onClick={() => setSubTab("lots")}
          className={`rounded-xl py-2.5 text-xs font-extrabold transition ${
            subTab === "lots" ? "bg-ink text-paper" : "text-ink-muted"
          }`}
        >
          دانه‌ها و رستری‌ها ({toPersianDigits(snapshot.coffeeLots.length)})
        </button>
        <button
          type="button"
          onClick={() => setSubTab("recipes")}
          className={`rounded-xl py-2.5 text-xs font-extrabold transition ${
            subTab === "recipes" ? "bg-ink text-paper" : "text-ink-muted"
          }`}
        >
          رسپی دم‌آوری ({toPersianDigits(snapshot.brewRecipes.length)})
        </button>
      </div>

      {subTab === "lots" && (
        <div className="space-y-4">
          {/* Search + filters */}
          <div className="flex items-center gap-2 rounded-2xl bg-paper-tone px-3.5 py-2.5">
            <Search className="h-4 w-4 text-ink-muted" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجوی دانه، رُستری یا نت طعمی..."
              className="w-full bg-transparent text-xs font-medium text-ink placeholder:text-ink-faint focus:outline-none"
            />
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {(["all", "light", "medium_light", "medium", "medium_dark"] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRoastFilter(r)}
                className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-bold ${
                  roastFilter === r ? "bg-ink text-paper" : "bg-paper-tone text-ink-muted"
                }`}
              >
                {r === "all" ? "همه رُست‌ها" : ROAST_LEVEL_LABELS_FA[r]}
              </button>
            ))}
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {(["all", "v60", "espresso", "aeropress", "chemex", "french_press", "moka_pot", "cold_brew"] as const).map(
              (m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMethodFilter(m)}
                  className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-bold ${
                    methodFilter === m ? "bg-charcoal text-paper" : "bg-paper-tone text-ink-muted"
                  }`}
                >
                  {m === "all" ? "همه روش‌ها" : BREW_METHOD_LABELS_FA[m]}
                </button>
              ),
            )}
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {(["all", "citrus", "berry", "floral", "chocolate", "caramel", "nutty"] as const).map(
              (f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFlavorFilter(f)}
                  className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-bold ${
                    flavorFilter === f ? "bg-red text-paper" : "bg-paper-tone text-ink-muted"
                  }`}
                >
                  {f === "all" ? "همه طعم‌ها" : FLAVOR_FAMILY_LABELS_FA[f]}
                </button>
              ),
            )}
          </div>

          {/* CoffeeLot Cards */}
          <div className="space-y-3">
            {filteredLots.map((lot) => {
              const roastery = roasteryById.get(lot.roasteryId);
              const roasteryReview = snapshot.reviewSummaries[`roastery:${lot.roasteryId}`];
              const stamped = isStamped(lot.id);

              return (
                <article key={lot.id} className="rounded-[24px] bg-paper-tone p-4">
                  <div className="flex gap-3.5">
                    <div className="relative h-22 w-22 shrink-0 overflow-hidden rounded-2xl bg-paper">
                      <img
                        src={lot.imageUrl}
                        alt={lot.nameFa}
                        className="h-full w-full object-cover"
                      />
                      <img
                        src={lot.botanicalCutoutUrl}
                        alt=""
                        className="absolute right-1 bottom-1 h-9 w-9 object-contain"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-[11px] font-semibold text-ink-muted">
                            {roastery?.nameFa} · {roastery?.cityFa}
                          </p>
                          <h2 className="text-base font-black text-ink">{lot.nameFa}</h2>
                        </div>
                        <button
                          type="button"
                          onClick={() => onToggleStamp("coffee_lot", lot.id)}
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition ${
                            stamped ? "bg-red text-paper" : "bg-paper text-ink-muted hover:text-ink"
                          }`}
                          aria-label="ذخیره به شکل تمبر"
                        >
                          <StampIcon className="h-4 w-4" />
                        </button>
                      </div>

                      <p className="mt-1 text-[11px] text-ink-muted">
                        {lot.processFa} · ارتفاع {toPersianDigits(lot.altitudeMeters)} متر ·{" "}
                        {ROAST_LEVEL_LABELS_FA[lot.roastLevel]}
                      </p>

                      <div className="mt-2 flex flex-wrap gap-1">
                        {lot.tastingNotesFa.map((note) => (
                          <span
                            key={note}
                            className="rounded-full bg-paper px-2.5 py-0.5 text-[10px] font-bold text-ink"
                          >
                            {note}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mt-3.5 flex items-center justify-between">
                    <span className="text-xs font-black text-ink">
                      {formatToman(lot.priceToman250g)}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onSubmitReview("roastery", lot.roasteryId, "positive")}
                        className="flex items-center gap-1 rounded-xl bg-paper px-2.5 py-1.5 text-[11px] font-bold text-ink hover:bg-paper-deep"
                      >
                        <ThumbsUp className="h-3 w-3 text-red" />
                        <span>{toPersianDigits(roasteryReview?.approvalPercent ?? 100)}٪</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onSubmitReview("roastery", lot.roasteryId, "negative")}
                        aria-label="نظر منفی برای رُستری"
                        className="rounded-xl bg-paper p-1.5 text-ink-muted hover:text-red"
                      >
                        <ThumbsDown className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenStoryWithCoffee(lot.id)}
                        className="rounded-xl bg-ink px-3 py-1.5 text-[11px] font-bold text-paper"
                      >
                        استوری
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {subTab === "recipes" && (
        <div className="space-y-4">
          {/* Recipe selector + New button */}
          <div className="flex items-center justify-between">
            <div className="flex gap-1.5 overflow-x-auto">
              {snapshot.brewRecipes.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    setActiveRecipeId(r.id);
                    setElapsedSec(0);
                    setTimerRunning(false);
                  }}
                  className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold ${
                    activeRecipe?.id === r.id
                      ? "bg-ink text-paper"
                      : "bg-paper-tone text-ink-muted"
                  }`}
                >
                  {BREW_METHOD_LABELS_FA[r.brewMethod]} · {r.titleFa.slice(0, 18)}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setShowNewForm((v) => !v)}
              className="mr-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red text-paper"
              aria-label="افزودن رسپی جدید"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          {showNewForm && (
            <form
              onSubmit={handleCreateOrUpdateRecipe}
              className="space-y-3 rounded-[24px] bg-paper-tone p-4"
            >
              <p className="text-xs font-black text-red">
                {editingRecipeId ? "ویرایش رسپی دم‌آوری" : "ثبت رسپی دم‌آوری شخصی"}
              </p>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="نام رسپی (مثلاً V60 صبحگاهی من)"
                className="w-full rounded-xl bg-paper px-3.5 py-2.5 text-xs font-bold text-ink focus:outline-none"
              />
              <div className="grid grid-cols-3 gap-2">
                <label className="rounded-xl bg-paper p-2.5 text-[10px] font-bold text-ink-muted">
                  قهوه (گرم)
                  <input
                    type="number"
                    min={5}
                    max={80}
                    value={newDose}
                    onChange={(e) => setNewDose(Number(e.target.value))}
                    className="mt-1 w-full bg-transparent text-sm font-black text-ink focus:outline-none"
                  />
                </label>
                <label className="rounded-xl bg-paper p-2.5 text-[10px] font-bold text-ink-muted">
                  آب (میلی‌لیتر)
                  <input
                    type="number"
                    min={20}
                    max={1500}
                    value={newWater}
                    onChange={(e) => setNewWater(Number(e.target.value))}
                    className="mt-1 w-full bg-transparent text-sm font-black text-ink focus:outline-none"
                  />
                </label>
                <label className="rounded-xl bg-paper p-2.5 text-[10px] font-bold text-ink-muted">
                  دما (°C)
                  <input
                    type="number"
                    min={10}
                    max={100}
                    value={newTemp}
                    onChange={(e) => setNewTemp(Number(e.target.value))}
                    className="mt-1 w-full bg-transparent text-sm font-black text-ink focus:outline-none"
                  />
                </label>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={newMethod}
                  onChange={(e) => setNewMethod(e.target.value as BrewMethod)}
                  className="rounded-xl bg-paper px-3 py-2 text-xs font-bold text-ink"
                >
                  {Object.entries(BREW_METHOD_LABELS_FA).map(([id, label]) => (
                    <option key={id} value={id}>
                      {label}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={newGrind}
                  onChange={(e) => setNewGrind(e.target.value)}
                  placeholder="درجه آسیاب"
                  className="rounded-xl bg-paper px-3 py-2 text-xs font-bold text-ink"
                />
              </div>

              {/* Editable Pour Schedule Steps */}
              <div className="space-y-2 rounded-xl bg-paper p-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-black text-ink">مراحل ریزش آب (ثانیه / گرم)</span>
                  <button
                    type="button"
                    onClick={addPourStep}
                    className="rounded-lg bg-paper-tone px-2 py-1 text-[10px] font-bold text-red"
                  >
                    + مرحله
                  </button>
                </div>
                {newSteps.map((st, idx) => (
                  <div key={idx} className="grid grid-cols-12 items-center gap-1 text-[10px]">
                    <input
                      type="text"
                      value={st.labelFa}
                      onChange={(e) =>
                        setNewSteps((prev) =>
                          prev.map((s, i) => (i === idx ? { ...s, labelFa: e.target.value } : s)),
                        )
                      }
                      className="col-span-5 rounded-lg bg-paper-tone px-2 py-1.5 font-bold text-ink"
                    />
                    <input
                      type="number"
                      min={0}
                      value={st.startSecond}
                      onChange={(e) =>
                        setNewSteps((prev) =>
                          prev.map((s, i) =>
                            i === idx ? { ...s, startSecond: Number(e.target.value) } : s,
                          ),
                        )
                      }
                      aria-label="شروع ثانیه"
                      className="col-span-2 rounded-lg bg-paper-tone px-1 py-1.5 text-center font-bold text-ink"
                    />
                    <input
                      type="number"
                      min={1}
                      value={st.endSecond}
                      onChange={(e) =>
                        setNewSteps((prev) =>
                          prev.map((s, i) =>
                            i === idx ? { ...s, endSecond: Number(e.target.value) } : s,
                          ),
                        )
                      }
                      aria-label="پایان ثانیه"
                      className="col-span-2 rounded-lg bg-paper-tone px-1 py-1.5 text-center font-bold text-ink"
                    />
                    <input
                      type="number"
                      min={0}
                      value={st.waterGrams}
                      onChange={(e) =>
                        setNewSteps((prev) =>
                          prev.map((s, i) =>
                            i === idx ? { ...s, waterGrams: Number(e.target.value) } : s,
                          ),
                        )
                      }
                      aria-label="وزن آب"
                      className="col-span-2 rounded-lg bg-paper-tone px-1 py-1.5 text-center font-bold text-ink"
                    />
                    <button
                      type="button"
                      disabled={newSteps.length <= 1}
                      onClick={() =>
                        setNewSteps((prev) => prev.filter((_, i) => i !== idx))
                      }
                      aria-label="حذف مرحله"
                      className="col-span-1 flex justify-center text-ink-muted hover:text-red disabled:opacity-30"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-ink py-3 text-xs font-black text-paper"
              >
                {editingRecipeId ? "ثبت تغییرات رسپی" : "ذخیره رسپی در دفترچه"}
              </button>
            </form>
          )}

          {/* Active Recipe Interactive Timer Card */}
          {activeRecipe && activeMetrics && (
            <div className="space-y-4 rounded-[28px] bg-charcoal p-5 text-paper">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="rounded-full bg-red px-2.5 py-0.5 text-[10px] font-black text-paper">
                    {BREW_METHOD_LABELS_FA[activeRecipe.brewMethod]}
                  </span>
                  <h2 className="mt-2 text-xl font-black">{activeRecipe.titleFa}</h2>
                  <p className="mt-1 text-xs text-paper/65">آسیاب: {activeRecipe.grindSizeFa}</p>
                </div>
                <div className="flex gap-1.5">
                  {activeRecipe.tasterId === snapshot.taster.id && (
                    <button
                      type="button"
                      onClick={() => startEditRecipe(activeRecipe)}
                      aria-label="ویرایش رسپی"
                      className="flex items-center gap-1 rounded-xl bg-charcoal-tone px-2.5 py-2 text-xs font-bold text-paper"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleCopyRecipe(activeRecipe)}
                    className="flex items-center gap-1 rounded-xl bg-charcoal-tone px-3 py-2 text-xs font-bold text-paper"
                  >
                    {copiedId === activeRecipe.id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-red" />
                        <span>کپی شد</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>اشتراک</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2 text-center">
                {[
                  { k: "قهوه", v: `${toPersianDigits(activeRecipe.doseGrams)}g` },
                  { k: "آب", v: `${toPersianDigits(activeRecipe.waterGrams)}ml` },
                  { k: "نسبت", v: activeMetrics.ratioLabelFa },
                  { k: "دما", v: `${toPersianDigits(activeRecipe.waterTempCelsius)}°` },
                ].map((m) => (
                  <div key={m.k} className="rounded-xl bg-charcoal-tone py-2.5">
                    <p className="text-[10px] text-paper/55">{m.k}</p>
                    <p className="mt-0.5 text-xs font-black">{m.v}</p>
                  </div>
                ))}
              </div>

              {/* Live Timer */}
              <div className="flex items-center justify-between rounded-2xl bg-paper px-4 py-3.5 text-ink">
                <div className="flex items-center gap-2.5">
                  <Timer className="h-5 w-5 text-red" />
                  <div>
                    <p className="text-2xl font-black leading-none">
                      {formatDurationPersian(elapsedSec)}
                    </p>
                    <p className="text-[10px] font-semibold text-ink-muted">
                      از {activeMetrics.totalDurationFa}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setTimerRunning((r) => !r)}
                    className="flex items-center gap-1.5 rounded-xl bg-red px-4 py-2 text-xs font-black text-paper"
                  >
                    {timerRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    <span>{timerRunning ? "توقف" : "شروع دم"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTimerRunning(false);
                      setElapsedSec(0);
                    }}
                    aria-label="ریست تایمر"
                    className="rounded-xl bg-paper-tone p-2 text-ink"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Pour Steps */}
              <div className="space-y-2">
                {activeRecipe.steps.map((step, idx) => {
                  const isActive =
                    timerRunning && elapsedSec >= step.startSecond && elapsedSec < step.endSecond;
                  const isDone = elapsedSec >= step.endSecond;
                  return (
                    <div
                      key={`${step.startSecond}-${idx}`}
                      className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-xs ${
                        isActive
                          ? "bg-red text-paper font-extrabold"
                          : isDone
                            ? "bg-paper/10 text-paper/60"
                            : "bg-charcoal-tone text-paper/90"
                      }`}
                    >
                      <span>
                        {toPersianDigits(idx + 1)}. {step.labelFa}
                      </span>
                      <span className="shrink-0 font-bold">
                        {formatDurationPersian(step.startSecond)}–{formatDurationPersian(step.endSecond)} ·{" "}
                        {toPersianDigits(step.waterGrams)}g
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
