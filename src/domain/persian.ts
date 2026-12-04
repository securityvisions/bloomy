import type {
  BrewMethod,
  DrinkKind,
  FlavorFamily,
  MagazineCategory,
  RestockOrderStatus,
  RoastLevel,
} from "./types";

const PERSIAN_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"] as const;

export function toPersianDigits(value: number | string): string {
  return String(value).replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)] ?? digit);
}

export function formatToman(amount: number): string {
  const formatted = amount.toLocaleString("en-US");
  return `${toPersianDigits(formatted)} تومان`;
}

export function formatDurationPersian(totalSeconds: number): string {
  const safe = Math.max(0, Math.round(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${toPersianDigits(minutes)}:${toPersianDigits(String(seconds).padStart(2, "0"))}`;
}

export const BREW_METHOD_LABELS_FA: Record<BrewMethod, string> = {
  v60: "دمی V60",
  espresso: "اسپرسو",
  aeropress: "ائروپرس",
  chemex: "کمکس",
  french_press: "فرنچ‌پرس",
  moka_pot: "موکاپات",
  cold_brew: "کلد برو",
};

export const ROAST_LEVEL_LABELS_FA: Record<RoastLevel, string> = {
  light: "لایت · روشن",
  medium_light: "مدیوم‌لایت",
  medium: "مدیوم · متعادل",
  medium_dark: "مدیوم‌دارک",
};

export const FLAVOR_FAMILY_LABELS_FA: Record<FlavorFamily, string> = {
  citrus: "مرکباتی",
  berry: "توتی و میوه‌ای",
  floral: "گلی و یاس",
  chocolate: "شکلاتی",
  caramel: "کاراملی",
  nutty: "آجیلی و فندقی",
};

export const DRINK_CATALOG: Record<
  DrinkKind,
  { readonly labelFa: string; readonly defaultCaffeineMg: number; readonly imageUrl: string }
> = {
  espresso: {
    labelFa: "اسپرسو دبل",
    defaultCaffeineMg: 126,
    imageUrl: "/media/drink_espresso_cut.png",
  },
  v60: {
    labelFa: "دمی V60",
    defaultCaffeineMg: 115,
    imageUrl: "/media/drink_v60_cut.png",
  },
  latte: {
    labelFa: "لاته",
    defaultCaffeineMg: 75,
    imageUrl: "/media/drink_latte_cut.png",
  },
  iced_brew: {
    labelFa: "آیس برو",
    defaultCaffeineMg: 135,
    imageUrl: "/media/drink_iced_cut.png",
  },
  matcha: {
    labelFa: "ماچا لاته",
    defaultCaffeineMg: 68,
    imageUrl: "/media/drink_matcha.jpg",
  },
  cold_brew: {
    labelFa: "کلد برو",
    defaultCaffeineMg: 165,
    imageUrl: "/media/drink_iced_cut.png",
  },
};

export const MAGAZINE_CATEGORY_LABELS_FA: Record<MagazineCategory, string> = {
  brewing: "آموزش دم‌آوری",
  origin: "خاستگاه و دانه",
  news: "اخبار قهوه",
};

export const RESTOCK_STATUS_LABELS_FA: Record<RestockOrderStatus, string> = {
  pending: "در انتظار تأیید",
  confirmed: "تأیید شده",
  shipped: "ارسال شده",
};
