"use client";

import { useState } from "react";
import { Coffee, Stamp as StampIcon, Store, X } from "lucide-react";
import { toPersianDigits } from "@/domain/persian";
import type { BloomyBootstrapSnapshot } from "@/service/bloomy-service";

export function StampAlbumView({
  snapshot,
  onToggleStamp,
  onOpenStoryWithCoffee,
  onNavigateExplore,
}: {
  readonly snapshot: BloomyBootstrapSnapshot;
  readonly onToggleStamp: (targetKind: "coffee_lot" | "cafe", targetId: string) => Promise<void>;
  readonly onOpenStoryWithCoffee: (coffeeLotId: string) => void;
  readonly onNavigateExplore: () => void;
}) {
  const [filter, setFilter] = useState<"all" | "coffee_lot" | "cafe">("all");

  const coffeeById = new Map(snapshot.coffeeLots.map((c) => [c.id, c]));
  const roasteryById = new Map(snapshot.roasteries.map((r) => [r.id, r]));
  const cafeById = new Map(snapshot.cafes.map((c) => [c.id, c]));

  const visible = snapshot.stamps.filter((s) => filter === "all" || s.targetKind === filter);

  return (
    <div className="space-y-5 pb-28">
      <header className="pt-2">
        <p className="text-xs font-bold text-red">کلکسیون شخصی تو · الهام از تمبر</p>
        <h1 className="text-2xl font-black text-ink">
          دفترچه تمبر ({toPersianDigits(snapshot.stamps.length)})
        </h1>
        <p className="mt-1 text-xs text-ink-muted">
          هر قهوه یا کافه‌ای که دوست داری مثل یک تمبر کلکسیونی به دفترت می‌چسبد.
        </p>
      </header>

      <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-paper-tone p-1.5">
        {(
          [
            { id: "all", label: "همه تمبرها" },
            { id: "coffee_lot", label: "قهوه‌ها" },
            { id: "cafe", label: "کافه‌ها" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`rounded-xl py-2 text-xs font-extrabold transition ${
              filter === tab.id ? "bg-ink text-paper" : "text-ink-muted"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="space-y-4 rounded-[28px] bg-paper-tone px-6 py-12 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-paper text-red">
            <StampIcon className="h-7 w-7" />
          </div>
          <div className="space-y-1">
            <p className="text-base font-black text-ink">صفحه دفترچه‌ات هنوز خالی است</p>
            <p className="text-xs leading-6 text-ink-muted">
              روی آیکون تمبر کنار هر قهوه یا کافه بزن تا مثل تمبر پستی کلکسیونی اینجا بچسبد.
            </p>
          </div>
          <button
            type="button"
            onClick={onNavigateExplore}
            className="rounded-xl bg-ink px-5 py-2.5 text-xs font-black text-paper"
          >
            گشت‌وگذار در قهوه‌ها
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3.5">
          {visible.map((stamp, idx) => {
            if (stamp.targetKind === "coffee_lot") {
              const lot = coffeeById.get(stamp.targetId);
              if (!lot) return null;
              const roastery = roasteryById.get(lot.roasteryId);
              return (
                <article
                  key={stamp.id}
                  className="stamp-perforated flex flex-col justify-between bg-paper p-3 shadow-[0_10px_24px_rgba(23,22,21,0.1)]"
                >
                  <div>
                    <div className="relative overflow-hidden rounded-xl">
                      <img
                        src={lot.imageUrl}
                        alt={lot.nameFa}
                        className="h-28 w-full object-cover"
                      />
                      <span className="absolute top-2 right-2 rounded-full bg-red px-2 py-0.5 text-[9px] font-black text-paper">
                        #{toPersianDigits(idx + 1)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onToggleStamp("coffee_lot", lot.id)}
                        aria-label="برداشتن تمبر"
                        className="absolute top-2 left-2 flex h-6 w-6 items-center justify-center rounded-full bg-paper/90 text-ink"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="mt-2.5 space-y-0.5">
                      <p className="flex items-center gap-1 text-[10px] font-bold text-red">
                        <Coffee className="h-3 w-3" />
                        <span>{roastery?.nameFa}</span>
                      </p>
                      <h3 className="text-xs font-black leading-5 text-ink">{lot.nameFa}</h3>
                      <p className="text-[10px] text-ink-muted">
                        {lot.tastingNotesFa.slice(0, 2).join(" · ")}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenStoryWithCoffee(lot.id)}
                    className="mt-3 w-full rounded-lg bg-paper-tone py-1.5 text-[10px] font-extrabold text-ink hover:bg-ink hover:text-paper"
                  >
                    ساخت استوری تمبر
                  </button>
                </article>
              );
            }

            const cafe = cafeById.get(stamp.targetId);
            if (!cafe) return null;
            return (
              <article
                key={stamp.id}
                className="stamp-perforated flex flex-col justify-between bg-paper p-3 shadow-[0_10px_24px_rgba(23,22,21,0.1)]"
              >
                <div>
                  <div className="relative overflow-hidden rounded-xl">
                    <img
                      src={cafe.imageUrl}
                      alt={cafe.nameFa}
                      className="h-28 w-full object-cover"
                    />
                    <span className="absolute top-2 right-2 rounded-full bg-charcoal px-2 py-0.5 text-[9px] font-black text-paper">
                      کافه
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleStamp("cafe", cafe.id)}
                      aria-label="برداشتن تمبر کافه"
                      className="absolute top-2 left-2 flex h-6 w-6 items-center justify-center rounded-full bg-paper/90 text-ink"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="mt-2.5 space-y-0.5">
                    <p className="flex items-center gap-1 text-[10px] font-bold text-red">
                      <Store className="h-3 w-3" />
                      <span>
                        {cafe.cityFa} · {cafe.neighborhoodFa}
                      </span>
                    </p>
                    <h3 className="text-xs font-black leading-5 text-ink">{cafe.nameFa}</h3>
                    <p className="text-[10px] text-ink-muted">{cafe.signatureDrinkFa}</p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
