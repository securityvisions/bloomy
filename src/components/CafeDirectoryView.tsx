"use client";

import { useState } from "react";
import {
  Camera,
  CheckCircle2,
  Gift,
  MapPin,
  Stamp as StampIcon,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import { BREW_METHOD_LABELS_FA, toPersianDigits } from "@/domain/persian";
import type { BloomyBootstrapSnapshot } from "@/service/bloomy-service";

export function CafeDirectoryView({
  snapshot,
  onToggleStamp,
  onSubmitReview,
  onAwardLoyaltyStamp,
  onRedeemLoyalty,
  onOpenStoryWithCafe,
}: {
  readonly snapshot: BloomyBootstrapSnapshot;
  readonly onToggleStamp: (targetKind: "coffee_lot" | "cafe", targetId: string) => Promise<void>;
  readonly onSubmitReview: (
    targetKind: "cafe" | "roastery",
    targetId: string,
    sentiment: "positive" | "negative",
    noteFa?: string,
  ) => Promise<void>;
  readonly onAwardLoyaltyStamp: (
    cafeId: string,
    source: "story_share" | "cafe_code",
    codeInput?: string,
  ) => Promise<void>;
  readonly onRedeemLoyalty: (cafeId: string, threshold: 3 | 5 | 10) => Promise<void>;
  readonly onOpenStoryWithCafe: (cafeId: string) => void;
}) {
  const [subTab, setSubTab] = useState<"directory" | "loyalty">("directory");
  const [cityFilter, setCityFilter] = useState<string>("همه");
  const [methodFilter, setMethodFilter] = useState<string>("all");
  const [vibeQuery, setVibeQuery] = useState<string>("");
  const [reviewDrafts, setReviewDrafts] = useState<Record<string, string>>({});
  const [codeInputs, setCodeInputs] = useState<Record<string, string>>({});

  const cities = ["همه", ...new Set(snapshot.cafes.map((c) => c.cityFa))];
  const filteredCafes = snapshot.cafes.filter((c) => {
    if (cityFilter !== "همه" && c.cityFa !== cityFilter) return false;
    if (methodFilter !== "all" && !c.brewMethods.includes(methodFilter as never)) return false;
    if (vibeQuery.trim()) {
      const hay = `${c.nameFa} ${c.neighborhoodFa} ${c.vibeTagFa} ${c.signatureDrinkFa}`;
      if (!hay.includes(vibeQuery.trim())) return false;
    }
    return true;
  });
  const isStamped = (id: string) =>
    snapshot.stamps.some((s) => s.targetKind === "cafe" && s.targetId === id);

  return (
    <div className="space-y-5 pb-28">
      <header className="pt-2">
        <p className="text-xs font-bold text-red">کافه‌گردی تخصصی و وفاداری دیجیتال</p>
        <h1 className="text-2xl font-black text-ink">کافه‌ها و کارت مهر</h1>
      </header>

      <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-paper-tone p-1.5">
        <button
          type="button"
          onClick={() => setSubTab("directory")}
          className={`rounded-xl py-2.5 text-xs font-extrabold transition ${
            subTab === "directory" ? "bg-ink text-paper" : "text-ink-muted"
          }`}
        >
          لیست کافه‌ها ({toPersianDigits(snapshot.cafes.length)})
        </button>
        <button
          type="button"
          onClick={() => setSubTab("loyalty")}
          className={`rounded-xl py-2.5 text-xs font-extrabold transition ${
            subTab === "loyalty" ? "bg-ink text-paper" : "text-ink-muted"
          }`}
        >
          کارت مهر دیجیتال
        </button>
      </div>

      {subTab === "directory" && (
        <div className="space-y-4">
          <div className="space-y-2">
            <input
              type="text"
              value={vibeQuery}
              onChange={(e) => setVibeQuery(e.target.value)}
              placeholder="جستجو بر اساس محله، فضا یا نوشیدنی ویژه..."
              className="w-full rounded-2xl bg-paper-tone px-3.5 py-2.5 text-xs font-medium text-ink placeholder:text-ink-faint focus:outline-none"
            />
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {cities.map((city) => (
                <button
                  key={city}
                  type="button"
                  onClick={() => setCityFilter(city)}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold ${
                    cityFilter === city ? "bg-ink text-paper" : "bg-paper-tone text-ink-muted"
                  }`}
                >
                  {city}
                </button>
              ))}
            </div>
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {(["all", "v60", "espresso", "cold_brew", "aeropress"] as const).map((method) => (
                <button
                  key={method}
                  type="button"
                  onClick={() => setMethodFilter(method)}
                  className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-bold ${
                    methodFilter === method ? "bg-red text-paper" : "bg-paper-tone text-ink-muted"
                  }`}
                >
                  {method === "all" ? "همه روش‌ها" : BREW_METHOD_LABELS_FA[method]}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3.5">
            {filteredCafes.map((cafe) => {
              const summary = snapshot.reviewSummaries[`cafe:${cafe.id}`];
              const stamped = isStamped(cafe.id);
              const note = reviewDrafts[cafe.id] ?? "";

              return (
                <article key={cafe.id} className="overflow-hidden rounded-[26px] bg-paper-tone">
                  <div className="relative h-40">
                    <img
                      src={cafe.imageUrl}
                      alt={cafe.nameFa}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute top-3 right-3 flex items-center gap-1 rounded-full bg-paper px-3 py-1 text-[11px] font-bold text-ink">
                      <MapPin className="h-3 w-3 text-red" />
                      <span>
                        {cafe.cityFa} · {cafe.neighborhoodFa}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleStamp("cafe", cafe.id)}
                      className={`absolute top-3 left-3 flex h-9 w-9 items-center justify-center rounded-full transition ${
                        stamped ? "bg-red text-paper" : "bg-paper text-ink"
                      }`}
                      aria-label="ذخیره کافه به شکل تمبر"
                    >
                      <StampIcon className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="space-y-3 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h2 className="text-base font-black text-ink">{cafe.nameFa}</h2>
                        <p className="text-xs text-ink-muted">{cafe.vibeTagFa}</p>
                      </div>
                      <span className="rounded-full bg-paper px-2.5 py-1 text-[11px] font-black text-red">
                        {toPersianDigits(summary?.approvalPercent ?? 100)}٪ رضایت
                      </span>
                    </div>

                    <p className="rounded-xl bg-paper px-3 py-2 text-xs font-semibold text-ink">
                      پیشنهاد ویژه بار: <span className="font-black">{cafe.signatureDrinkFa}</span>
                    </p>

                    <div className="flex flex-wrap gap-1">
                      {cafe.brewMethods.map((m) => (
                        <span
                          key={m}
                          className="rounded-full bg-paper px-2.5 py-0.5 text-[10px] font-bold text-ink-muted"
                        >
                          {BREW_METHOD_LABELS_FA[m]}
                        </span>
                      ))}
                    </div>

                    {/* Ultra-simple 1-tap QuickReview */}
                    <div className="space-y-2 rounded-2xl bg-paper p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-extrabold text-ink">
                          ارزیابی سریع تو از این کافه:
                        </span>
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={async () => {
                              await onSubmitReview("cafe", cafe.id, "positive", note);
                              setReviewDrafts((d) => ({ ...d, [cafe.id]: "" }));
                            }}
                            className="flex items-center gap-1 rounded-xl bg-ink px-3 py-1.5 text-[11px] font-bold text-paper active:scale-95"
                          >
                            <ThumbsUp className="h-3 w-3" />
                            <span>خوب بود</span>
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await onSubmitReview("cafe", cafe.id, "negative", note);
                              setReviewDrafts((d) => ({ ...d, [cafe.id]: "" }));
                            }}
                            className="flex items-center gap-1 rounded-xl bg-paper-tone px-3 py-1.5 text-[11px] font-bold text-ink-muted hover:text-red"
                          >
                            <ThumbsDown className="h-3 w-3" />
                            <span>نه چندان</span>
                          </button>
                        </div>
                      </div>
                      <input
                        type="text"
                        value={note}
                        onChange={(e) =>
                          setReviewDrafts((d) => ({ ...d, [cafe.id]: e.target.value }))
                        }
                        placeholder="یادداشت کوتاه اختیاری (مثلاً اسپرسوش عالی بود)..."
                        className="w-full rounded-xl bg-paper-tone px-3 py-1.5 text-[11px] text-ink placeholder:text-ink-faint focus:outline-none"
                      />
                      {summary && summary.recentReviews.length > 0 && (
                        <div className="space-y-1 pt-1">
                          {summary.recentReviews.slice(0, 2).map((rev) => (
                            <p key={rev.id} className="text-[10px] text-ink-muted">
                              {rev.sentiment === "positive" ? "● " : "○ "}
                              {rev.noteFa ?? (rev.sentiment === "positive" ? "تجربه مثبت ثبت شد" : "نیاز به بهبود")}
                            </p>
                          ))}
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenStoryWithCafe(cafe.id)}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-red py-2.5 text-xs font-black text-paper"
                    >
                      <Camera className="h-4 w-4" />
                      <span>عکس و استوری بگیر ← دریافت مهر دیجیتال کافه</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {subTab === "loyalty" && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-paper-blush p-4 text-xs leading-6 text-ink">
            <span className="font-black text-red">کارت مهر دیجیتال بلومی:</span> دیگر نگران گم‌شدن
            کارت کاغذی کافه نباش! با هر استوری از قهوه‌ات یا وارد کردن کد روی کانتر کافه، یک مهر
            جدید می‌خورد: <strong>مهر ۳</strong> (۱۵٪ تخفیف)، <strong>مهر ۵</strong> (۱ قهوه
            رایگان)، <strong>مهر ۱۰</strong> (۲ قهوه رایگان).
          </div>

          {snapshot.loyaltyCards.map((card) => (
            <article
              key={card.cafeId}
              className="space-y-4 rounded-[28px] bg-charcoal p-5 text-paper"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[11px] font-semibold text-paper/60">
                    {card.cafe.cityFa} · {card.cafe.neighborhoodFa}
                  </p>
                  <h2 className="text-lg font-black">{card.cafe.nameFa}</h2>
                </div>
                <div className="rounded-full bg-red px-3 py-1 text-xs font-black">
                  {toPersianDigits(card.stampCount)} از ۱۰ مهر
                </div>
              </div>

              {/* 10-slot digital stamp grid */}
              <div className="grid grid-cols-5 gap-2">
                {Array.from({ length: 10 }, (_, idx) => {
                  const slot = idx + 1;
                  const filled = slot <= card.stampCount;
                  const isRewardSlot = slot === 3 || slot === 5 || slot === 10;
                  return (
                    <div
                      key={slot}
                      className={`flex h-12 flex-col items-center justify-center rounded-xl text-xs font-black transition ${
                        filled
                          ? "bg-red text-paper"
                          : isRewardSlot
                            ? "bg-paper/12 text-paper ring-1 ring-red/70"
                            : "bg-charcoal-tone text-paper/40"
                      }`}
                    >
                      {filled ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : isRewardSlot ? (
                        <Gift className="h-4 w-4 text-red" />
                      ) : (
                        <span>{toPersianDigits(slot)}</span>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Milestone Redemption Chips */}
              <div className="space-y-2">
                {card.milestones.map((m) => (
                  <div
                    key={m.threshold}
                    className="flex items-center justify-between rounded-xl bg-charcoal-tone px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <span className="font-black text-red">مهر {toPersianDigits(m.threshold)}:</span>{" "}
                      <span className="font-semibold text-paper">{m.titleFa}</span>
                    </div>
                    {m.redeemed ? (
                      <span className="rounded-full bg-paper/10 px-2.5 py-1 text-[10px] font-bold text-paper/60">
                        استفاده شد
                      </span>
                    ) : m.unlocked ? (
                      <button
                        type="button"
                        onClick={() => onRedeemLoyalty(card.cafeId, m.threshold)}
                        className="rounded-full bg-paper px-3 py-1 text-[11px] font-black text-ink"
                      >
                        دریافت جایزه
                      </button>
                    ) : (
                      <span className="text-[10px] text-paper/45">قفل</span>
                    )}
                  </div>
                ))}
              </div>

              {/* Actions: Story check-in OR Cafe Counter Code */}
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => onOpenStoryWithCafe(card.cafeId)}
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-red py-2.5 text-xs font-black text-paper"
                >
                  <Camera className="h-3.5 w-3.5" />
                  <span>استوری بگیر + مهر بخوره</span>
                </button>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={codeInputs[card.cafeId] ?? ""}
                    onChange={(e) =>
                      setCodeInputs((c) => ({ ...c, [card.cafeId]: e.target.value }))
                    }
                    placeholder="کد روی کانتر کافه را وارد کن"
                    className="min-w-0 flex-1 rounded-xl bg-paper px-3 py-2 text-[11px] font-bold text-ink placeholder:text-ink-faint focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      await onAwardLoyaltyStamp(card.cafeId, "cafe_code", codeInputs[card.cafeId]);
                      setCodeInputs((c) => ({ ...c, [card.cafeId]: "" }));
                    }}
                    className="shrink-0 rounded-xl bg-paper-tone px-3 py-2 text-[11px] font-black text-ink"
                  >
                    ثبت
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
