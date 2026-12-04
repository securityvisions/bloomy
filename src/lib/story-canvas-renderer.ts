import { toPersianDigits } from "@/domain/persian";
import type { StoryArtifactPayload } from "@/domain/types";

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const imgRatio = img.width / img.height;
  const boxRatio = w / h;
  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;
  if (imgRatio > boxRatio) {
    sw = img.height * boxRatio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / boxRatio;
    sy = (img.height - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

function drawBloomyMon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  color: string,
  holeColor: string,
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  const pr = r * 0.54;
  const off = r * 0.44;
  for (const [dx, dy] of [
    [0, -off],
    [off, 0],
    [0, off],
    [-off, 0],
  ] as const) {
    ctx.beginPath();
    ctx.arc(dx, dy, pr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = holeColor;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.24, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPaperGrain(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.save();
  ctx.fillStyle = "rgba(255,255,255,0.035)";
  for (let i = 0; i < 1800; i++) {
    const x = (i * 197) % w;
    const y = (i * 353) % h;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.restore();
}

export async function renderStoryArtifactToPng(
  payload: StoryArtifactPayload,
): Promise<Blob> {
  const W = 1080;
  const H = 1920;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas context unavailable");

  if (typeof document !== "undefined" && document.fonts) {
    await document.fonts.ready;
  }

  const photo = await loadImage(payload.photoUrl);
  const { palette } = payload;

  ctx.direction = "rtl";

  // Background (completely transparent in sticker mode!)
  if (!payload.transparentSticker) {
    ctx.fillStyle = palette.primaryBg;
    ctx.fillRect(0, 0, W, H);
    drawPaperGrain(ctx, W, H);
  } else {
    ctx.clearRect(0, 0, W, H);
  }

  if (payload.artifactKind === "museum_stamp") {
    const sx = 120;
    const sy = 250;
    const sw = 840;
    const sh = 1260;

    // Perforated stamp sheet
    ctx.save();
    ctx.fillStyle = palette.surfacePaper;
    ctx.shadowColor = "rgba(0,0,0,0.45)";
    ctx.shadowBlur = 60;
    ctx.shadowOffsetY = 30;
    ctx.fillRect(sx, sy, sw, sh);
    ctx.restore();

    // Perforation notches around border
    ctx.save();
    ctx.globalCompositeOperation = payload.transparentSticker ? "destination-out" : "source-over";
    ctx.fillStyle = palette.primaryBg;
    for (let x = sx; x <= sx + sw; x += 36) {
      ctx.beginPath();
      ctx.arc(x, sy, 11, 0, Math.PI * 2);
      ctx.arc(x, sy + sh, 11, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let y = sy; y <= sy + sh; y += 36) {
      ctx.beginPath();
      ctx.arc(sx, y, 11, 0, Math.PI * 2);
      ctx.arc(sx + sw, y, 11, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Inner engraved frame + photo
    ctx.strokeStyle = "rgba(23,22,21,0.18)";
    ctx.lineWidth = 3;
    ctx.strokeRect(sx + 46, sy + 46, sw - 92, sh - 92);

    if (photo) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(sx + 68, sy + 140, sw - 136, 760);
      ctx.clip();
      drawCoverImage(ctx, photo, sx + 68, sy + 140, sw - 136, 760);
      ctx.restore();
    }

    // Wavy Japanese red postmark top-left
    ctx.save();
    ctx.strokeStyle = palette.accentRed;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(sx + 150, sy + 140, 56, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(sx + 150, sy + 140, 44, 0, Math.PI * 2);
    ctx.stroke();
    for (let wave = 0; wave < 4; wave++) {
      ctx.beginPath();
      ctx.moveTo(sx + 218, sy + 116 + wave * 16);
      ctx.quadraticCurveTo(sx + 264, sy + 104 + wave * 16, sx + 310, sy + 116 + wave * 16);
      ctx.stroke();
    }
    ctx.fillStyle = palette.accentRed;
    ctx.font = '800 28px "Peyda", sans-serif';
    ctx.textAlign = "center";
    ctx.fillText(`${toPersianDigits(payload.matchPercent)}٪`, sx + 150, sy + 149);
    ctx.restore();

    // Stamp caption block
    ctx.fillStyle = palette.ink;
    ctx.textAlign = "right";
    ctx.font = '900 54px "Peyda", sans-serif';
    ctx.fillText(payload.coffeeNameFa, sx + sw - 74, sy + 995);

    ctx.fillStyle = palette.mutedInk;
    ctx.font = '600 32px "Peyda", sans-serif';
    ctx.fillText(`${payload.roasteryNameFa} · ${payload.brewLineFa}`, sx + sw - 74, sy + 1058);

    ctx.fillStyle = palette.accentRed;
    ctx.font = '700 26px "Peyda", sans-serif';
    ctx.fillText(payload.rarityLineFa, sx + sw - 74, sy + 1125);

    ctx.fillStyle = palette.mutedInk;
    ctx.textAlign = "left";
    ctx.font = '600 24px "Peyda", sans-serif';
    ctx.fillText(payload.dateLabelFa, sx + 74, sy + 1192);
    drawBloomyMon(ctx, sx + sw - 96, sy + 1184, 22, palette.accentRed, palette.surfacePaper);
  } else if (payload.artifactKind === "tasting_ticket") {
    const tx = 130;
    const ty = 280;
    const tw = 820;
    const th = 1280;

    ctx.save();
    ctx.fillStyle = palette.surfacePaper;
    ctx.beginPath();
    ctx.roundRect(tx, ty, tw, th, 36);
    ctx.fill();
    ctx.restore();

    // Side ticket notches
    ctx.save();
    ctx.globalCompositeOperation = payload.transparentSticker ? "destination-out" : "source-over";
    ctx.fillStyle = palette.primaryBg;
    ctx.beginPath();
    ctx.arc(tx, ty + 930, 32, 0, Math.PI * 2);
    ctx.arc(tx + tw, ty + 930, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Perforation line
    ctx.save();
    ctx.setLineDash([12, 12]);
    ctx.strokeStyle = "rgba(23,22,21,0.25)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(tx + 46, ty + 930);
    ctx.lineTo(tx + tw - 46, ty + 930);
    ctx.stroke();
    ctx.restore();

    // Photo top
    if (photo) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(tx + 44, ty + 44, tw - 88, 600, 24);
      ctx.clip();
      drawCoverImage(ctx, photo, tx + 44, ty + 44, tw - 88, 600);
      ctx.restore();
    }

    ctx.fillStyle = palette.accentRed;
    ctx.textAlign = "right";
    ctx.font = '800 28px "Peyda", sans-serif';
    ctx.fillText("بلیط کاپینگ · TASTING PASS", tx + tw - 54, ty + 716);

    ctx.fillStyle = palette.ink;
    ctx.font = '900 54px "Peyda", sans-serif';
    ctx.fillText(payload.coffeeNameFa, tx + tw - 54, ty + 792);

    ctx.fillStyle = palette.mutedInk;
    ctx.font = '600 30px "Peyda", sans-serif';
    ctx.fillText(`${payload.cafeNameFa} · ${payload.brewLineFa}`, tx + tw - 54, ty + 858);

    // Tear-off stub
    ctx.fillStyle = palette.ink;
    ctx.textAlign = "right";
    ctx.font = '900 76px "Peyda", sans-serif';
    ctx.fillText(`${toPersianDigits(payload.matchPercent)}٪`, tx + tw - 54, ty + 1068);

    ctx.fillStyle = palette.mutedInk;
    ctx.font = '700 26px "Peyda", sans-serif';
    ctx.fillText(payload.identityHeadlineFa, tx + tw - 54, ty + 1126);

    // Mini barcode on stub left
    ctx.fillStyle = palette.ink;
    const widths = [6, 3, 9, 4, 3, 8, 5, 3, 10, 4, 6, 3, 8, 4, 6];
    let bx = tx + 64;
    for (const w of widths) {
      ctx.fillRect(bx, ty + 1015, w, 125);
      bx += w + 8;
    }
    drawBloomyMon(ctx, tx + tw - 76, ty + 1210, 20, palette.accentRed, palette.surfacePaper);
  } else if (payload.artifactKind === "cafe_receipt") {
    const rx = 170;
    const ry = 230;
    const rw = 740;
    const rh = 1360;

    // Zigzag paper receipt
    ctx.save();
    ctx.fillStyle = palette.surfacePaper;
    ctx.beginPath();
    ctx.moveTo(rx, ry + 20);
    for (let x = rx; x < rx + rw; x += 26) {
      ctx.lineTo(x + 13, ry);
      ctx.lineTo(x + 26, ry + 20);
    }
    ctx.lineTo(rx + rw, ry + rh - 20);
    for (let x = rx + rw; x > rx; x -= 26) {
      ctx.lineTo(x - 13, ry + rh);
      ctx.lineTo(x - 26, ry + rh - 20);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = palette.ink;
    ctx.textAlign = "center";
    ctx.font = '900 44px "Peyda", sans-serif';
    ctx.fillText(payload.cafeNameFa, rx + rw / 2, ry + 118);

    ctx.fillStyle = palette.mutedInk;
    ctx.font = '600 26px "Peyda", sans-serif';
    ctx.fillText(`${payload.dateLabelFa} · فیش کاپینگ بلومی`, rx + rw / 2, ry + 168);

    if (photo) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(rx + 56, ry + 215, rw - 112, 500, 14);
      ctx.clip();
      drawCoverImage(ctx, photo, rx + 56, ry + 215, rw - 112, 500);
      ctx.restore();
    }

    const rows: readonly [string, string][] = [
      ["دانه قهوه", payload.coffeeNameFa],
      ["رُستری", payload.roasteryNameFa],
      ["نت و روش", payload.brewLineFa],
      ["تطابق ذائقه", `${toPersianDigits(payload.matchPercent)}٪`],
      ["تیپ قهوه‌نوش", payload.identityHeadlineFa],
    ];
    let rowY = ry + 805;
    for (const [k, v] of rows) {
      ctx.fillStyle = palette.mutedInk;
      ctx.textAlign = "right";
      ctx.font = '600 26px "Peyda", sans-serif';
      ctx.fillText(k, rx + rw - 58, rowY);

      ctx.fillStyle = palette.ink;
      ctx.textAlign = "left";
      ctx.font = '800 28px "Peyda", sans-serif';
      ctx.fillText(v, rx + 58, rowY);
      rowY += 68;
    }

    // Red ink stamp
    ctx.save();
    ctx.translate(rx + 180, ry + 1190);
    ctx.rotate(-0.14);
    ctx.strokeStyle = palette.accentRed;
    ctx.lineWidth = 6;
    ctx.strokeRect(-110, -40, 220, 80);
    ctx.fillStyle = palette.accentRed;
    ctx.textAlign = "center";
    ctx.font = '900 34px "Peyda", sans-serif';
    ctx.fillText("ثبت شد · مهر کافه", 0, 12);
    ctx.restore();

    drawBloomyMon(ctx, rx + rw - 92, ry + 1235, 22, palette.accentRed, palette.surfacePaper);
  } else if (payload.artifactKind === "bloomy_blend") {
    // Spotify Blend-inspired two-taster compatibility poster
    const cx = W / 2;
    ctx.save();
    ctx.fillStyle = palette.surfacePaper;
    ctx.beginPath();
    ctx.roundRect(110, 260, 860, 1340, 44);
    ctx.fill();
    ctx.restore();

    // Two overlapping matte editorial circles
    ctx.save();
    ctx.fillStyle = palette.accentRed;
    ctx.globalAlpha = 0.92;
    ctx.beginPath();
    ctx.arc(cx - 115, 680, 190, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = palette.ink;
    ctx.globalAlpha = 0.88;
    ctx.beginPath();
    ctx.arc(cx + 115, 680, 190, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = palette.surfacePaper;
    ctx.textAlign = "center";
    ctx.font = '900 112px "Peyda", sans-serif';
    ctx.fillText(
      `${toPersianDigits(payload.blendCompatibilityPercent ?? 88)}٪`,
      cx,
      718,
    );

    ctx.fillStyle = palette.accentRed;
    ctx.font = '800 30px "Peyda", sans-serif';
    ctx.fillText("بلومی بلِند · تطابق ذائقه دو نفره", cx, 985);

    ctx.fillStyle = palette.ink;
    ctx.font = '900 56px "Peyda", sans-serif';
    ctx.fillText(`تو × ${payload.blendPartnerNameFa ?? "سارا"}`, cx, 1082);

    ctx.fillStyle = palette.mutedInk;
    ctx.font = '600 32px "Peyda", sans-serif';
    ctx.fillText(`دانه مشترک پیشنهادی: ${payload.coffeeNameFa}`, cx, 1175);
    ctx.fillText(payload.brewLineFa, cx, 1232);

    ctx.fillStyle = palette.ink;
    ctx.font = '700 28px "Peyda", sans-serif';
    ctx.fillText(payload.rarityLineFa, cx, 1350);

    drawBloomyMon(ctx, cx, 1485, 26, palette.accentRed, palette.surfacePaper);
  } else {
    // Monthly Coffee Wrapped poster
    ctx.save();
    ctx.fillStyle = palette.surfacePaper;
    ctx.beginPath();
    ctx.roundRect(100, 220, 880, 1420, 40);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = palette.accentRed;
    ctx.textAlign = "right";
    ctx.font = '800 30px "Peyda", sans-serif';
    ctx.fillText("قهوه‌نامه ماهانه بلومی · آذر ۱۴۰۵", 910, 340);

    ctx.fillStyle = palette.ink;
    ctx.font = '900 68px "Peyda", sans-serif';
    ctx.fillText(payload.identityHeadlineFa, 910, 445);

    if (photo) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(160, 510, 760, 480, 26);
      ctx.clip();
      drawCoverImage(ctx, photo, 160, 510, 760, 480);
      ctx.restore();
    }

    const cups = toPersianDigits(Math.max(1, payload.monthlyCupCount ?? 18));
    const streak = toPersianDigits(Math.max(1, payload.monthlyStreakDays ?? 12));

    ctx.fillStyle = palette.ink;
    ctx.textAlign = "right";
    ctx.font = '900 108px "Peyda", sans-serif';
    ctx.fillText(`${cups} فنجان`, 910, 1140);

    ctx.fillStyle = palette.mutedInk;
    ctx.font = '700 32px "Peyda", sans-serif';
    ctx.fillText(`دانه محبوب ماه: ${payload.coffeeNameFa}`, 910, 1225);
    ctx.fillText(`رکورد تداوم: ${streak} روز متوالی`, 910, 1285);

    ctx.fillStyle = palette.accentRed;
    ctx.font = '700 28px "Peyda", sans-serif';
    ctx.fillText(payload.rarityLineFa, 910, 1380);

    drawBloomyMon(ctx, 210, 1520, 26, palette.accentRed, palette.surfacePaper);
  }

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("PNG export failed"));
    }, "image/png");
  });
}
