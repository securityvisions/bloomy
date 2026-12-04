import { BREW_METHOD_LABELS_FA, formatDurationPersian, toPersianDigits } from "./persian";
import type { BrewMethod, BrewPourStep, BrewRecipe } from "./types";

export interface NewBrewRecipeInput {
  readonly titleFa: string;
  readonly brewMethod: BrewMethod;
  readonly coffeeLotId?: string;
  readonly doseGrams: number;
  readonly waterGrams: number;
  readonly grindSizeFa: string;
  readonly waterTempCelsius: number;
  readonly steps: readonly BrewPourStep[];
  readonly notesFa?: string;
}

export interface BrewMetrics {
  readonly ratio: number;
  readonly ratioLabel: string;
  readonly ratioLabelFa: string;
  readonly totalSeconds: number;
  readonly totalDurationFa: string;
}

export function computeBrewMetrics(input: {
  readonly doseGrams: number;
  readonly waterGrams: number;
  readonly steps: readonly BrewPourStep[];
}): BrewMetrics {
  const ratio = input.doseGrams > 0 ? input.waterGrams / input.doseGrams : 0;
  const ratioFixed = ratio.toFixed(1);
  const totalSeconds = input.steps.reduce((max, step) => Math.max(max, step.endSecond), 0);

  return {
    ratio: Number(ratioFixed),
    ratioLabel: `1:${ratioFixed}`,
    ratioLabelFa: `۱ به ${toPersianDigits(ratioFixed)}`,
    totalSeconds,
    totalDurationFa: formatDurationPersian(totalSeconds),
  };
}

export function validateBrewRecipeInput(
  input: NewBrewRecipeInput,
): { readonly ok: true } | { readonly ok: false; readonly reasonFa: string } {
  if (!input.titleFa.trim()) {
    return { ok: false, reasonFa: "عنوان رسپی نمی‌تواند خالی باشد." };
  }
  if (input.doseGrams <= 0 || input.doseGrams > 200) {
    return { ok: false, reasonFa: "وزن قهوه باید بین ۱ تا ۲۰۰ گرم باشد." };
  }
  if (input.waterGrams <= 0 || input.waterGrams > 3000) {
    return { ok: false, reasonFa: "حجم آب باید بین ۱ تا ۳۰۰۰ میلی‌لیتر باشد." };
  }
  if (input.waterTempCelsius < 5 || input.waterTempCelsius > 100) {
    return { ok: false, reasonFa: "دمای آب باید بین ۵ تا ۱۰۰ درجه سانتی‌گراد باشد." };
  }
  if (input.steps.length === 0) {
    return { ok: false, reasonFa: "حداقل یک مرحله ریزش آب وارد کن." };
  }

  let prevEnd = 0;
  for (const step of input.steps) {
    if (step.endSecond <= step.startSecond) {
      return { ok: false, reasonFa: "زمان پایان هر مرحله باید بعد از زمان شروع آن باشد." };
    }
    if (step.startSecond < prevEnd) {
      return { ok: false, reasonFa: "مراحل ریزش آب نباید هم‌پوشانی زمانی داشته باشند." };
    }
    prevEnd = step.endSecond;
  }

  return { ok: true };
}

export function formatRecipeShareTextFa(recipe: BrewRecipe): string {
  const metrics = computeBrewMetrics(recipe);
  const lines = [
    `☕ ${recipe.titleFa} (${BREW_METHOD_LABELS_FA[recipe.brewMethod]})`,
    `• قهوه: ${toPersianDigits(recipe.doseGrams)} گرم | آب: ${toPersianDigits(recipe.waterGrams)} میلی‌لیتر (${metrics.ratioLabelFa})`,
    `• آسیاب: ${recipe.grindSizeFa} | دما: ${toPersianDigits(recipe.waterTempCelsius)}°C | زمان کل: ${metrics.totalDurationFa}`,
    ...recipe.steps.map(
      (step, index) =>
        `${toPersianDigits(index + 1)}. ${formatDurationPersian(step.startSecond)} تا ${formatDurationPersian(step.endSecond)} — ${toPersianDigits(step.waterGrams)}g · ${step.labelFa}`,
    ),
    "— ساخته‌شده با بلومی",
  ];
  return lines.join("\n");
}
