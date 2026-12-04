"use client";

import { useState } from "react";
import { ArrowRight, BookOpen, Flame, Package, Plus, Sprout } from "lucide-react";
import {
  MAGAZINE_CATEGORY_LABELS_FA,
  RESTOCK_STATUS_LABELS_FA,
  toPersianDigits,
} from "@/domain/persian";
import type { MagazineCategory, RestockOrderStatus } from "@/domain/types";
import type { BloomyBootstrapSnapshot } from "@/service/bloomy-service";

export function MagazineOverlay({
  snapshot,
  onClose,
  onOpenRecipe,
}: {
  readonly snapshot: BloomyBootstrapSnapshot;
  readonly onClose: () => void;
  readonly onOpenRecipe: (recipeId: string) => void;
}) {
  const [category, setCategory] = useState<MagazineCategory | "all">("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const visible = snapshot.magazineArticles.filter(
    (a) => category === "all" || a.category === category,
  );
  const selected = snapshot.magazineArticles.find((a) => a.id === selectedId);

  return (
    <div className="space-y-5 pb-28">
      <header className="flex items-center justify-between pt-2">
        <button
          type="button"
          onClick={selected ? () => setSelectedId(null) : onClose}
          className="flex items-center gap-1.5 rounded-full bg-paper-tone px-3.5 py-1.5 text-xs font-bold text-ink"
        >
          <ArrowRight className="h-4 w-4" />
          <span>{selected ? "بازگشت به مجله" : "بازگشت"}</span>
        </button>
        <div className="flex items-center gap-1.5 text-xs font-black text-red">
          <BookOpen className="h-4 w-4" />
          <span>مجله و آموزش بلومی</span>
        </div>
      </header>

      {selected ? (
        <article className="space-y-4">
          <img
            src={selected.coverImageUrl}
            alt={selected.titleFa}
            className="h-52 w-full rounded-[26px] object-cover"
          />
          <div className="space-y-2">
            <p className="text-xs font-bold text-red">
              {MAGAZINE_CATEGORY_LABELS_FA[selected.category]} · {selected.publishedDateFa} ·{" "}
              {toPersianDigits(selected.readMinutes)} دقیقه مطالعه
            </p>
            <h1 className="text-2xl font-black leading-9 text-ink">{selected.titleFa}</h1>
            <p className="text-sm font-semibold leading-7 text-ink-muted">{selected.subtitleFa}</p>
          </div>
          <div className="space-y-3.5 rounded-[24px] bg-paper-tone p-5 text-sm leading-8 text-ink">
            {selected.bodyParagraphsFa.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>
          {selected.linkedRecipeId && (
            <button
              type="button"
              onClick={() => onOpenRecipe(selected.linkedRecipeId!)}
              className="w-full rounded-2xl bg-ink py-3.5 text-xs font-black text-paper"
            >
              باز کردن رسپی و تایمر دم‌آوری مرتبط
            </button>
          )}
        </article>
      ) : (
        <>
          <div className="flex gap-1.5">
            {(["all", "brewing", "origin", "news"] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${
                  category === cat ? "bg-ink text-paper" : "bg-paper-tone text-ink-muted"
                }`}
              >
                {cat === "all" ? "همه مطالب" : MAGAZINE_CATEGORY_LABELS_FA[cat]}
              </button>
            ))}
          </div>

          <div className="space-y-3.5">
            {visible.map((article) => (
              <button
                key={article.id}
                type="button"
                onClick={() => setSelectedId(article.id)}
                className="block w-full overflow-hidden rounded-[26px] bg-paper-tone text-right transition hover:bg-paper-deep"
              >
                <img
                  src={article.coverImageUrl}
                  alt={article.titleFa}
                  className="h-36 w-full object-cover"
                />
                <div className="space-y-1.5 p-4">
                  <p className="text-[11px] font-bold text-red">
                    {MAGAZINE_CATEGORY_LABELS_FA[article.category]} · {toPersianDigits(article.readMinutes)}{" "}
                    دقیقه
                  </p>
                  <h2 className="text-base font-black leading-7 text-ink">{article.titleFa}</h2>
                  <p className="text-xs leading-6 text-ink-muted">{article.subtitleFa}</p>
                </div>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export function AdvancedB2BOverlay({
  snapshot,
  onClose,
  onToggleAdvancedMode,
  onSubmitRoastProposal,
  onCreateRestockOrder,
  onUpdateRestockStatus,
}: {
  readonly snapshot: BloomyBootstrapSnapshot;
  readonly onClose: () => void;
  readonly onToggleAdvancedMode: (enabled: boolean) => Promise<void>;
  readonly onSubmitRoastProposal: (input: {
    roasteryId: string;
    coffeeNameFa: string;
    targetDropTempC: number;
    developmentPercent: number;
    points: readonly { minute: number; tempCelsius: number; phaseFa: string }[];
    notesFa: string;
  }) => Promise<void>;
  readonly onCreateRestockOrder: (input: {
    buyerNameFa: string;
    lotTitleFa: string;
    lotKind: "roasted" | "green";
    quantityKg: number;
    requestedDateFa: string;
  }) => Promise<void>;
  readonly onUpdateRestockStatus: (orderId: string, status: RestockOrderStatus) => Promise<void>;
}) {
  const [branch, setBranch] = useState<"roast" | "green" | "crm">("roast");

  // Roast profile form state (editable time-temperature curve)
  const [roasteryId, setRoasteryId] = useState(snapshot.roasteries[0]?.id ?? "");
  const [coffeeName, setCoffeeName] = useState("اتیوپی گوجی · لایت فیلتر");
  const [dropTemp, setDropTemp] = useState(203);
  const [devPercent, setDevPercent] = useState(14.5);
  const [curvePoints, setCurvePoints] = useState<
    { minute: number; tempCelsius: number; phaseFa: string }[]
  >([
    { minute: 0, tempCelsius: 185, phaseFa: "شارژ درام" },
    { minute: 4.5, tempCelsius: 162, phaseFa: "زردشدن" },
    { minute: 8.2, tempCelsius: 195, phaseFa: "ترک اول" },
    { minute: 9.8, tempCelsius: 203, phaseFa: "تخلیه" },
  ]);
  const [roastNotes, setRoastNotes] = useState("شعله ملایم پس از ترک اول برای شفافیت نت یاس");

  // Restock CRM form state
  const [buyerName, setBuyerName] = useState("کافه دَم · فرشته");
  const [lotTitle, setLotTitle] = useState(snapshot.greenBeanLots[0]?.nameFa ?? "");
  const [lotKind, setLotKind] = useState<"roasted" | "green">("green");
  const [quantityKg, setQuantityKg] = useState(30);

  async function handleRoastSubmit(e: React.FormEvent) {
    e.preventDefault();
    await onSubmitRoastProposal({
      roasteryId,
      coffeeNameFa: coffeeName,
      targetDropTempC: dropTemp,
      developmentPercent: devPercent,
      points: curvePoints,
      notesFa: roastNotes,
    });
  }

  async function handleRestockSubmit(e: React.FormEvent) {
    e.preventDefault();
    await onCreateRestockOrder({
      buyerNameFa: buyerName,
      lotTitleFa: lotTitle,
      lotKind,
      quantityKg,
      requestedDateFa: "۱۸ آذر ۱۴۰۵",
    });
  }

  return (
    <div className="space-y-5 pb-28">
      <header className="flex items-center justify-between pt-2">
        <button
          type="button"
          onClick={onClose}
          className="flex items-center gap-1.5 rounded-full bg-paper-tone px-3.5 py-1.5 text-xs font-bold text-ink"
        >
          <ArrowRight className="h-4 w-4" />
          <span>بازگشت</span>
        </button>
        <button
          type="button"
          onClick={() => onToggleAdvancedMode(!snapshot.taster.advancedModeEnabled)}
          className={`rounded-full px-3.5 py-1.5 text-xs font-black ${
            snapshot.taster.advancedModeEnabled
              ? "bg-red text-paper"
              : "bg-paper-tone text-ink-muted"
          }`}
        >
          {snapshot.taster.advancedModeEnabled ? "حالت حرفه‌ای فعال" : "فعال‌سازی حالت حرفه‌ای"}
        </button>
      </header>

      <div className="rounded-[26px] bg-charcoal p-5 text-paper">
        <p className="text-xs font-bold text-red">ADVANCED MODE · باریستا، رُستر و کنترل کیفیت</p>
        <h1 className="mt-1 text-xl font-black">پنل تخصصی رُست، دانه سبز و تأمین</h1>
      </div>

      {!snapshot.taster.advancedModeEnabled ? (
        <div className="space-y-4 rounded-[26px] bg-paper-tone p-5 text-center">
          <p className="text-sm font-black text-ink">حالت پیشرفته (B2B) غیرفعال است</p>
          <p className="text-xs leading-6 text-ink-muted">
            این بخش ویژه باریستاها، رُسترها و کارشناسان کنترل کیفیت برای ارسال پروفایل رُست،
            درخواست نمونه دانه سبز و مدیریت سفارش‌های Supply & Restock است.
          </p>
          <button
            type="button"
            onClick={() => onToggleAdvancedMode(true)}
            className="rounded-xl bg-red px-5 py-3 text-xs font-black text-paper"
          >
            فعال‌سازی حالت پیشرفته
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-paper-tone p-1.5">
            {(
              [
                { id: "roast", label: "پروفایل رُست", icon: Flame },
                { id: "green", label: "دانه سبز", icon: Sprout },
                { id: "crm", label: "تأمین و CRM", icon: Package },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setBranch(tab.id)}
                  className={`flex flex-col items-center gap-1 rounded-xl py-2.5 text-[11px] font-extrabold ${
                    branch === tab.id ? "bg-ink text-paper" : "text-ink-muted"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {branch === "roast" && (
            <div className="space-y-4">
              <form onSubmit={handleRoastSubmit} className="space-y-3 rounded-[24px] bg-paper-tone p-4">
                <p className="text-xs font-black text-red">پیشنهاد پروفایل رُست به رُستری</p>
                <select
                  value={roasteryId}
                  onChange={(e) => setRoasteryId(e.target.value)}
                  className="w-full rounded-xl bg-paper px-3 py-2.5 text-xs font-bold text-ink"
                >
                  {snapshot.roasteries.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.nameFa} ({r.cityFa})
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={coffeeName}
                  onChange={(e) => setCoffeeName(e.target.value)}
                  className="w-full rounded-xl bg-paper px-3 py-2.5 text-xs font-bold text-ink"
                  placeholder="نام دانه / لات"
                />
                <div className="grid grid-cols-2 gap-2">
                  <label className="rounded-xl bg-paper p-2.5 text-[10px] font-bold text-ink-muted">
                    دمای تخلیه (°C)
                    <input
                      type="number"
                      min={185}
                      max={225}
                      value={dropTemp}
                      onChange={(e) => setDropTemp(Number(e.target.value))}
                      className="mt-1 w-full bg-transparent text-sm font-black text-ink"
                    />
                  </label>
                  <label className="rounded-xl bg-paper p-2.5 text-[10px] font-bold text-ink-muted">
                    توسعه (Development %)
                    <input
                      type="number"
                      step={0.5}
                      min={10}
                      max={25}
                      value={devPercent}
                      onChange={(e) => setDevPercent(Number(e.target.value))}
                      className="mt-1 w-full bg-transparent text-sm font-black text-ink"
                    />
                  </label>
                </div>
                <div className="space-y-1.5 rounded-xl bg-paper p-3">
                  <p className="text-[10px] font-black text-ink-muted">نقاط زمان-دما منحنی رُست</p>
                  {curvePoints.map((pt, idx) => (
                    <div key={pt.phaseFa} className="grid grid-cols-3 items-center gap-2 text-[11px]">
                      <span className="font-bold text-ink">{pt.phaseFa}</span>
                      <input
                        type="number"
                        step={0.5}
                        min={0}
                        max={20}
                        value={pt.minute}
                        onChange={(e) =>
                          setCurvePoints((pts) =>
                            pts.map((item, i) =>
                              i === idx ? { ...item, minute: Number(e.target.value) } : item,
                            ),
                          )
                        }
                        aria-label={`دقیقه ${pt.phaseFa}`}
                        className="rounded-lg bg-paper-tone px-2 py-1 text-center font-bold text-ink"
                      />
                      <input
                        type="number"
                        min={80}
                        max={230}
                        value={pt.tempCelsius}
                        onChange={(e) =>
                          setCurvePoints((pts) =>
                            pts.map((item, i) =>
                              i === idx ? { ...item, tempCelsius: Number(e.target.value) } : item,
                            ),
                          )
                        }
                        aria-label={`دما ${pt.phaseFa}`}
                        className="rounded-lg bg-paper-tone px-2 py-1 text-center font-bold text-ink"
                      />
                    </div>
                  ))}
                </div>
                <textarea
                  rows={2}
                  value={roastNotes}
                  onChange={(e) => setRoastNotes(e.target.value)}
                  className="w-full rounded-xl bg-paper p-3 text-xs text-ink"
                />
                <button
                  type="submit"
                  className="w-full rounded-xl bg-ink py-3 text-xs font-black text-paper"
                >
                  ارسال پروفایل رُست به رُستری
                </button>
              </form>

              {snapshot.roastProposals.map((p) => (
                <div key={p.id} className="rounded-2xl bg-paper-tone p-3.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-black text-ink">{p.coffeeNameFa}</span>
                    <span className="rounded-full bg-paper-blush px-2.5 py-0.5 text-[10px] font-bold text-red">
                      ارسال شد
                    </span>
                  </div>
                  <p className="mt-1 text-ink-muted">
                    دمای تخلیه {toPersianDigits(p.targetDropTempC)}°C · توسعه{" "}
                    {toPersianDigits(p.developmentPercent)}٪
                  </p>
                </div>
              ))}
            </div>
          )}

          {branch === "green" && (
            <div className="space-y-3">
              {snapshot.greenBeanLots.map((lot) => (
                <article key={lot.id} className="space-y-2.5 rounded-[24px] bg-paper-tone p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-[11px] font-bold text-red">{lot.supplierFa}</p>
                      <h2 className="text-sm font-black text-ink">{lot.nameFa}</h2>
                    </div>
                    <span className="rounded-full bg-ink px-2.5 py-1 text-[11px] font-black text-paper">
                      SCA {toPersianDigits(lot.cuppingScore)}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
                    <div className="rounded-xl bg-paper py-2">
                      <p className="text-ink-muted">رطوبت</p>
                      <p className="font-black text-ink">{toPersianDigits(lot.moisturePercent)}٪</p>
                    </div>
                    <div className="rounded-xl bg-paper py-2">
                      <p className="text-ink-muted">سایز اسکرین</p>
                      <p className="font-black text-ink">{toPersianDigits(lot.screenSize)}</p>
                    </div>
                    <div className="rounded-xl bg-paper py-2">
                      <p className="text-ink-muted">موجودی</p>
                      <p className="font-black text-ink">{toPersianDigits(lot.availableKg)} kg</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onCreateRestockOrder({
                          buyerNameFa: buyerName,
                          lotTitleFa: `نمونه کاپینگ · ${lot.nameFa}`,
                          lotKind: "green",
                          quantityKg: 2,
                          requestedDateFa: "درخواست نمونه فوری",
                        })
                      }
                      className="rounded-xl bg-ink py-2.5 text-xs font-black text-paper"
                    >
                      درخواست نمونه ({toPersianDigits(2)} kg)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setLotTitle(lot.nameFa);
                        setLotKind("green");
                        setQuantityKg(lot.minOrderKg);
                        setBranch("crm");
                      }}
                      className="rounded-xl bg-red py-2.5 text-xs font-black text-paper"
                    >
                      سفارش عمده ({toPersianDigits(lot.minOrderKg)} kg+)
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}

          {branch === "crm" && (
            <div className="space-y-4">
              <form onSubmit={handleRestockSubmit} className="space-y-3 rounded-[24px] bg-paper-tone p-4">
                <p className="text-xs font-black text-red">ثبت سفارش Supply & Restock CRM</p>
                <input
                  type="text"
                  required
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  placeholder="نام کافه یا خریدار"
                  className="w-full rounded-xl bg-paper px-3 py-2.5 text-xs font-bold text-ink"
                />
                <input
                  type="text"
                  required
                  value={lotTitle}
                  onChange={(e) => setLotTitle(e.target.value)}
                  placeholder="نام دانه سبز یا برشته‌شده"
                  className="w-full rounded-xl bg-paper px-3 py-2.5 text-xs font-bold text-ink"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={lotKind}
                    onChange={(e) => setLotKind(e.target.value as "roasted" | "green")}
                    className="rounded-xl bg-paper px-3 py-2 text-xs font-bold text-ink"
                  >
                    <option value="green">دانه سبز (Green Bean)</option>
                    <option value="roasted">دانه برشته‌شده</option>
                  </select>
                  <input
                    type="number"
                    min={1}
                    value={quantityKg}
                    onChange={(e) => setQuantityKg(Number(e.target.value))}
                    className="rounded-xl bg-paper px-3 py-2 text-xs font-black text-ink"
                  />
                </div>
                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-ink py-3 text-xs font-black text-paper"
                >
                  <Plus className="h-4 w-4" />
                  <span>ثبت در پنل سفارش‌ها</span>
                </button>
              </form>

              <div className="space-y-2.5">
                {snapshot.restockOrders.map((order) => (
                  <div key={order.id} className="space-y-2 rounded-2xl bg-paper-tone p-4 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-black text-ink">{order.buyerNameFa}</span>
                      <span className="rounded-full bg-paper px-2.5 py-0.5 text-[10px] font-black text-red">
                        {RESTOCK_STATUS_LABELS_FA[order.status]}
                      </span>
                    </div>
                    <p className="text-ink-muted">
                      {order.lotTitleFa} · {toPersianDigits(order.quantityKg)} کیلوگرم
                    </p>
                    <div className="flex gap-1.5">
                      {(["pending", "confirmed", "shipped"] as const).map((status) => (
                        <button
                          key={status}
                          type="button"
                          onClick={() => onUpdateRestockStatus(order.id, status)}
                          className={`rounded-lg px-2.5 py-1 text-[10px] font-bold ${
                            order.status === status
                              ? "bg-ink text-paper"
                              : "bg-paper text-ink-muted"
                          }`}
                        >
                          {RESTOCK_STATUS_LABELS_FA[status]}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
