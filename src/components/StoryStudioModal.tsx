"use client";

import { useMemo, useRef, useState } from "react";
import {
  Camera,
  Check,
  Download,
  Layers,
  Share2,
  Sparkles,
  X,
} from "lucide-react";
import { toPersianDigits } from "@/domain/persian";
import {
  buildStoryArtifactPayload,
  computeMonthlyDrinkStats,
} from "@/domain/story-artifact-engine";
import type { StoryArtifactKind } from "@/domain/types";
import { renderStoryArtifactToPng } from "@/lib/story-canvas-renderer";
import type { BloomyBootstrapSnapshot } from "@/service/bloomy-service";
import { BloomyMark } from "./BloomyMark";

const ARTIFACT_OPTIONS: readonly {
  readonly id: StoryArtifactKind;
  readonly labelFa: string;
  readonly tagFa: string;
}[] = [
  { id: "museum_stamp", labelFa: "تمبر موزه", tagFa: "شیء کلکسیونی" },
  { id: "tasting_ticket", labelFa: "بلیط کاپینگ", tagFa: "توکیو پاس" },
  { id: "cafe_receipt", labelFa: "فیش کافه", tagFa: "مُهر جوهری" },
  { id: "bloomy_blend", labelFa: "بلند دو نفره", tagFa: "تطابق ذائقه" },
  { id: "monthly_wrapped", labelFa: "آذرِ من", tagFa: "پوستر ماهانه" },
];

export function StoryStudioModal({
  snapshot,
  initialCoffeeLotId,
  initialCafeId,
  onClose,
  onAwardLoyaltyFromStory,
}: {
  readonly snapshot: BloomyBootstrapSnapshot;
  readonly initialCoffeeLotId?: string;
  readonly initialCafeId?: string;
  readonly onClose: () => void;
  readonly onAwardLoyaltyFromStory: (cafeId: string) => Promise<void>;
}) {
  const [artifactKind, setArtifactKind] = useState<StoryArtifactKind>("museum_stamp");
  const [coffeeLotId, setCoffeeLotId] = useState<string>(
    initialCoffeeLotId ?? snapshot.coffeeMatches[0]?.coffeeLot.id ?? snapshot.coffeeLots[0]!.id,
  );
  const [cafeId, setCafeId] = useState<string>(initialCafeId ?? snapshot.cafes[0]!.id);
  const [transparentSticker, setTransparentSticker] = useState(false);
  const [partnerName, setPartnerName] = useState("سارا");
  const [uploadedPhotoUrl, setUploadedPhotoUrl] = useState<string | null>(null);
  const [awardLoyalty, setAwardLoyalty] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [exportedDone, setExportedDone] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const selectedLot =
    snapshot.coffeeLots.find((c) => c.id === coffeeLotId) ?? snapshot.coffeeLots[0]!;
  const selectedRoastery =
    snapshot.roasteries.find((r) => r.id === selectedLot.roasteryId) ?? snapshot.roasteries[0]!;
  const selectedCafe = snapshot.cafes.find((c) => c.id === cafeId);
  const matchPercent =
    snapshot.coffeeMatches.find((m) => m.coffeeLot.id === selectedLot.id)?.matchPercent ?? 96;

  const payload = useMemo(() => {
    const now = new Date();
    const monthlyStats = computeMonthlyDrinkStats(snapshot.drinkLogs, now);
    return buildStoryArtifactPayload({
      artifactKind,
      transparentSticker,
      coffeeLot: selectedLot,
      roastery: selectedRoastery,
      cafe: selectedCafe,
      matchPercent,
      palateProfile: snapshot.taster.palateProfile,
      customPhotoUrl: uploadedPhotoUrl ?? undefined,
      blendPartnerNameFa: partnerName,
      monthlyCupCount: monthlyStats.monthlyCupCount,
      monthlyStreakDays: monthlyStats.consecutiveStreakDays,
      now,
    });
  }, [
    artifactKind,
    transparentSticker,
    selectedLot,
    selectedRoastery,
    selectedCafe,
    matchPercent,
    snapshot.taster.palateProfile,
    uploadedPhotoUrl,
    partnerName,
    snapshot.drinkLogs,
  ]);

  function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setUploadedPhotoUrl(url);
  }

  async function handleExport(mode: "download" | "share") {
    setExporting(true);
    try {
      const blob = await renderStoryArtifactToPng(payload);
      const filename = `bloomy-${payload.artifactKind}${payload.transparentSticker ? "-sticker" : ""}.png`;

      if (mode === "share" && typeof navigator !== "undefined" && navigator.share) {
        const file = new File([blob], filename, { type: "image/png" });
        if (navigator.canShare?.({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: payload.coffeeNameFa,
            text: payload.rarityLineFa,
          });
        } else {
          downloadBlob(blob, filename);
        }
      } else {
        downloadBlob(blob, filename);
      }

      if (awardLoyalty && selectedCafe) {
        await onAwardLoyaltyFromStory(selectedCafe.id);
      }
      setExportedDone(true);
      setTimeout(() => setExportedDone(false), 2600);
    } finally {
      setExporting(false);
    }
  }

  function downloadBlob(blob: Blob, filename: string) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-center bg-charcoal/95 text-paper">
      <div className="flex h-dvh w-full max-w-[432px] flex-col overflow-y-auto px-4 py-4">
        {/* Top bar */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-red">استودیو استوری بلومی · ۹:۱۶</p>
            <h2 className="text-base font-black">
              {payload.palette.moodLabelFa}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن استودیو استوری"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-charcoal-tone text-paper"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Live 9:16 Preview Canvas */}
        <div className="my-3 flex justify-center">
          <div
            style={{
              backgroundColor: transparentSticker ? "transparent" : payload.palette.primaryBg,
              backgroundImage: transparentSticker
                ? "radial-gradient(rgba(246,243,236,0.16) 1px, transparent 1px)"
                : undefined,
              backgroundSize: transparentSticker ? "12px 12px" : undefined,
            }}
            className="relative flex aspect-[9/16] w-[248px] items-center justify-center overflow-hidden rounded-[26px] p-4 ring-1 ring-paper/15"
          >
            {artifactKind === "museum_stamp" && (
              <div
                style={{ backgroundColor: payload.palette.surfacePaper, color: payload.palette.ink }}
                className="stamp-perforated flex w-full flex-col p-3 shadow-2xl"
              >
                <div className="relative overflow-hidden rounded-lg">
                  <img
                    src={payload.photoUrl}
                    alt={payload.coffeeNameFa}
                    className="h-44 w-full object-cover"
                  />
                  <div
                    style={{ borderColor: payload.palette.accentRed, color: payload.palette.accentRed }}
                    className="absolute top-2 left-2 flex h-11 w-11 items-center justify-center rounded-full border-2 bg-paper/90 text-[11px] font-black"
                  >
                    {toPersianDigits(payload.matchPercent)}٪
                  </div>
                </div>
                <div className="mt-2.5 space-y-0.5 text-right">
                  <p className="text-sm font-black">{payload.coffeeNameFa}</p>
                  <p className="text-[10px] opacity-65">
                    {payload.roasteryNameFa} · {payload.brewLineFa}
                  </p>
                  <p style={{ color: payload.palette.accentRed }} className="pt-1 text-[9px] font-bold">
                    {payload.rarityLineFa}
                  </p>
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <BloomyMark size={14} color={payload.palette.accentRed} holeColor={payload.palette.surfacePaper} />
                  <span className="text-[9px] opacity-55">{payload.dateLabelFa}</span>
                </div>
              </div>
            )}

            {artifactKind === "tasting_ticket" && (
              <div
                style={{ backgroundColor: payload.palette.surfacePaper, color: payload.palette.ink }}
                className="w-full overflow-hidden rounded-2xl p-3 shadow-2xl"
              >
                <img
                  src={payload.photoUrl}
                  alt={payload.coffeeNameFa}
                  className="h-36 w-full rounded-xl object-cover"
                />
                <div className="mt-2.5 space-y-1">
                  <p style={{ color: payload.palette.accentRed }} className="text-[9px] font-black">
                    بلیط کاپینگ · TASTING PASS
                  </p>
                  <p className="text-sm font-black">{payload.coffeeNameFa}</p>
                  <p className="text-[10px] opacity-65">{payload.cafeNameFa}</p>
                </div>
                <div className="my-2.5 border-t border-dashed border-ink/25" />
                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-xl font-black leading-none">
                      {toPersianDigits(payload.matchPercent)}٪
                    </p>
                    <p className="mt-0.5 text-[9px] font-bold opacity-65">
                      {payload.identityHeadlineFa}
                    </p>
                  </div>
                  <BloomyMark size={16} color={payload.palette.accentRed} holeColor={payload.palette.surfacePaper} />
                </div>
              </div>
            )}

            {artifactKind === "cafe_receipt" && (
              <div
                style={{ backgroundColor: payload.palette.surfacePaper, color: payload.palette.ink }}
                className="w-full rounded-sm p-3 shadow-2xl"
              >
                <p className="text-center text-xs font-black">{payload.cafeNameFa}</p>
                <p className="text-center text-[9px] opacity-60">{payload.dateLabelFa}</p>
                <img
                  src={payload.photoUrl}
                  alt={payload.coffeeNameFa}
                  className="my-2 h-28 w-full rounded object-cover"
                />
                <div className="space-y-1 text-[10px]">
                  <div className="flex justify-between">
                    <span className="opacity-60">دانه</span>
                    <span className="font-bold">{payload.coffeeNameFa}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="opacity-60">تطابق</span>
                    <span className="font-black">{toPersianDigits(payload.matchPercent)}٪</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="opacity-60">تیپ</span>
                    <span className="font-bold">{payload.identityHeadlineFa}</span>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <span
                    style={{ borderColor: payload.palette.accentRed, color: payload.palette.accentRed }}
                    className="-rotate-6 border-2 px-2 py-0.5 text-[9px] font-black"
                  >
                    ثبت شد · مهر کافه
                  </span>
                  <BloomyMark size={14} color={payload.palette.accentRed} holeColor={payload.palette.surfacePaper} />
                </div>
              </div>
            )}

            {artifactKind === "bloomy_blend" && (
              <div
                style={{ backgroundColor: payload.palette.surfacePaper, color: payload.palette.ink }}
                className="flex w-full flex-col items-center rounded-3xl p-4 text-center shadow-2xl"
              >
                <div className="relative my-3 flex items-center justify-center">
                  <div
                    style={{ backgroundColor: payload.palette.accentRed }}
                    className="h-24 w-24 translate-x-4 rounded-full opacity-90"
                  />
                  <div
                    style={{ backgroundColor: payload.palette.ink }}
                    className="h-24 w-24 -translate-x-4 rounded-full opacity-90"
                  />
                  <span className="absolute text-2xl font-black text-paper">
                    {toPersianDigits(payload.blendCompatibilityPercent ?? 88)}٪
                  </span>
                </div>
                <p style={{ color: payload.palette.accentRed }} className="text-[10px] font-black">
                  بلومی بلِند · تطابق دو نفره
                </p>
                <p className="mt-1 text-base font-black">
                  تو × {payload.blendPartnerNameFa}
                </p>
                <p className="mt-1 text-[10px] opacity-70">{payload.coffeeNameFa}</p>
                <div className="mt-3">
                  <BloomyMark size={16} color={payload.palette.accentRed} holeColor={payload.palette.surfacePaper} />
                </div>
              </div>
            )}

            {artifactKind === "monthly_wrapped" && (
              <div
                style={{ backgroundColor: payload.palette.surfacePaper, color: payload.palette.ink }}
                className="w-full space-y-2 rounded-3xl p-3.5 text-right shadow-2xl"
              >
                <p style={{ color: payload.palette.accentRed }} className="text-[9px] font-black">
                  قهوه‌نامه ماهانه بلومی · {payload.dateLabelFa}
                </p>
                <p className="text-base font-black leading-snug">{payload.identityHeadlineFa}</p>
                <img
                  src={payload.photoUrl}
                  alt={payload.coffeeNameFa}
                  className="h-28 w-full rounded-xl object-cover"
                />
                <p className="text-2xl font-black">
                  {toPersianDigits(payload.monthlyCupCount ?? 0)} فنجان
                </p>
                <p className="text-[10px] opacity-70">دانه محبوب: {payload.coffeeNameFa}</p>
                <div className="flex justify-end pt-1">
                  <BloomyMark size={14} color={payload.palette.accentRed} holeColor={payload.palette.surfacePaper} />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Artifact carousel selector */}
        <div className="flex gap-1.5 overflow-x-auto pb-2">
          {ARTIFACT_OPTIONS.map((art) => (
            <button
              key={art.id}
              type="button"
              onClick={() => setArtifactKind(art.id)}
              className={`shrink-0 rounded-xl px-3 py-2 text-right transition ${
                artifactKind === art.id
                  ? "bg-red text-paper"
                  : "bg-charcoal-tone text-paper/75 hover:text-paper"
              }`}
            >
              <p className="text-xs font-black">{art.labelFa}</p>
              <p className="text-[9px] opacity-75">{art.tagFa}</p>
            </button>
          ))}
        </div>

        {/* Customization Controls */}
        <div className="mt-2 space-y-2.5 rounded-2xl bg-charcoal-tone p-3.5 text-xs">
          <div className="grid grid-cols-2 gap-2">
            <select
              value={coffeeLotId}
              onChange={(e) => setCoffeeLotId(e.target.value)}
              className="rounded-xl bg-charcoal px-2.5 py-2 text-[11px] font-bold text-paper"
            >
              {snapshot.coffeeLots.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nameFa}
                </option>
              ))}
            </select>
            <select
              value={cafeId}
              onChange={(e) => setCafeId(e.target.value)}
              className="rounded-xl bg-charcoal px-2.5 py-2 text-[11px] font-bold text-paper"
            >
              {snapshot.cafes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nameFa}
                </option>
              ))}
            </select>
          </div>

          {artifactKind === "bloomy_blend" && (
            <input
              type="text"
              value={partnerName}
              onChange={(e) => setPartnerName(e.target.value)}
              placeholder="نام همراهت در بلومی بلِند"
              className="w-full rounded-xl bg-charcoal px-3 py-2 text-xs font-bold text-paper focus:outline-none"
            />
          )}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="flex items-center gap-1.5 rounded-xl bg-charcoal px-3 py-2 text-[11px] font-bold text-paper"
            >
              <Camera className="h-3.5 w-3.5 text-red" />
              <span>{uploadedPhotoUrl ? "تغییر عکس من" : "آپلود عکس قهوه من"}</span>
            </button>

            <button
              type="button"
              onClick={() => setTransparentSticker((v) => !v)}
              className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-[11px] font-bold ${
                transparentSticker ? "bg-paper text-ink" : "bg-charcoal text-paper/80"
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              <span>استیکر شفاف PNG</span>
            </button>
          </div>

          <label className="flex cursor-pointer items-center gap-2 pt-1 text-[11px] text-paper/80">
            <input
              type="checkbox"
              checked={awardLoyalty}
              onChange={(e) => setAwardLoyalty(e.target.checked)}
              className="accent-red"
            />
            <Sparkles className="h-3.5 w-3.5 text-red" />
            <span>با انتشار این استوری، یک مهر به کارت وفاداری «{selectedCafe?.nameFa}» اضافه شود</span>
          </label>
        </div>

        {/* Export & Share Actions */}
        <div className="mt-3 grid grid-cols-2 gap-2.5 pb-3">
          <button
            type="button"
            disabled={exporting}
            onClick={() => handleExport("download")}
            className="flex items-center justify-center gap-1.5 rounded-2xl bg-paper py-3.5 text-xs font-black text-ink transition active:scale-95 disabled:opacity-60"
          >
            {exportedDone ? <Check className="h-4 w-4 text-red" /> : <Download className="h-4 w-4" />}
            <span>{exportedDone ? "ذخیره شد!" : "دانلود PNG ۱۰۸۰×۱۹۲۰"}</span>
          </button>
          <button
            type="button"
            disabled={exporting}
            onClick={() => handleExport("share")}
            className="flex items-center justify-center gap-1.5 rounded-2xl bg-red py-3.5 text-xs font-black text-paper transition active:scale-95 disabled:opacity-60"
          >
            <Share2 className="h-4 w-4" />
            <span>اشتراک در استوری</span>
          </button>
        </div>
      </div>
    </div>
  );
}
