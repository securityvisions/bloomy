"use client";

import { useRef, useState } from "react";
import { ArrowDown, Coffee, Compass, Plus, Stamp, Store } from "lucide-react";
import { BloomyMark } from "./BloomyMark";

export function OnboardingFlow({
  onFinish,
}: {
  readonly onFinish: (startQuizImmediately: boolean) => void;
}) {
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const touchStartY = useRef<number | null>(null);

  function advance() {
    if (step < 2) {
      setStep((s) => (s + 1) as 0 | 1 | 2);
    } else {
      onFinish(true);
    }
  }

  function handleTouchStart(e: React.TouchEvent) {
    touchStartY.current = e.touches[0]?.clientY ?? null;
  }

  function handleTouchEnd(e: React.TouchEvent) {
    if (touchStartY.current === null) return;
    const endY = e.changedTouches[0]?.clientY ?? touchStartY.current;
    const delta = touchStartY.current - endY;
    if (delta > 45 && step < 2) {
      setStep((s) => (s + 1) as 0 | 1 | 2);
    } else if (delta < -45 && step > 0) {
      setStep((s) => (s - 1) as 0 | 1 | 2);
    }
    touchStartY.current = null;
  }

  function handleWheel(e: React.WheelEvent) {
    if (e.deltaY > 36 && step < 2) {
      setStep((s) => (s + 1) as 0 | 1 | 2);
    } else if (e.deltaY < -36 && step > 0) {
      setStep((s) => (s - 1) as 0 | 1 | 2);
    }
  }

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onWheel={handleWheel}
      className="paper-grain relative flex min-h-dvh flex-col justify-between bg-paper px-6 py-8 text-ink"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <BloomyMark size={30} />
          <span className="text-lg font-extrabold tracking-tight">بلومی</span>
        </div>
        <button
          type="button"
          onClick={() => onFinish(false)}
          className="rounded-full bg-paper-tone px-3.5 py-1.5 text-xs font-semibold text-ink-muted transition hover:text-ink"
        >
          رد شدن
        </button>
      </div>

      {/* Vertical slide progress indicator */}
      <div className="my-6 flex flex-1 flex-col justify-center">
        {step === 0 && (
          <div className="space-y-6">
            <div className="relative overflow-hidden rounded-[28px] bg-charcoal">
              <img
                src="/media/bloom_art.jpg"
                alt="لحظه بلومینگ قهوه دمی"
                className="h-64 w-full object-cover opacity-90"
              />
              <div className="absolute right-4 bottom-4 rounded-full bg-paper px-3 py-1 text-xs font-bold text-ink">
                مرحله اول دم‌آوری · Bloom
              </div>
            </div>
            <div className="space-y-3">
              <p className="text-xs font-bold text-red">۰۱ / معرفی بلومی</p>
              <h1 className="text-3xl leading-[1.3] font-black">
                بلومی برات چیکار می‌کنه؟
              </h1>
              <p className="text-sm leading-7 text-ink-muted">
                اغلب قهوه‌هایی که می‌خریم با ذائقه‌مون هماهنگ نیستن. بلومی مثل یک باریستای
                همراه، سلیقه واقعی فنجانت رو می‌فهمه.
              </p>
            </div>
            <button
              type="button"
              onClick={advance}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-paper-tone py-3.5 text-sm font-bold text-ink transition hover:bg-paper-deep"
            >
              <span>به بالا بکش یا لمس کن</span>
              <ArrowDown className="h-4 w-4 animate-bounce text-red" />
            </button>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-6">
            <div className="relative flex h-64 items-center justify-center overflow-hidden rounded-[28px] bg-paper-tone p-6">
              <img
                src="/media/drink_v60_cut.png"
                alt="فنجان V60 بلومی"
                className="h-48 object-contain"
              />
              <img
                src="/media/note_citrus_cut.png"
                alt="نت مرکباتی"
                className="absolute top-5 left-6 h-16 object-contain"
              />
              <div className="absolute right-4 bottom-4 rounded-full bg-red px-3.5 py-1 text-xs font-extrabold text-paper">
                تطابق ۹۶٪ با ذائقه تو
              </div>
            </div>
            <div className="space-y-3">
              <p className="text-xs font-bold text-red">۰۲ / هسته اصلی بلومی</p>
              <h2 className="text-3xl leading-[1.3] font-black">
                طبق سلیقت بهت قهوه و کافه معرفی می‌کنه!
              </h2>
              <p className="text-sm leading-7 text-ink-muted">
                با ۵ سؤال کوتاه بر اساس استاندارد SCA، بهترین دانه‌های رستری‌های ایرانی و
                کافه‌های هماهنگ با ذائقه‌ت رو پیدا می‌کنی.
              </p>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <div className="space-y-2">
              <p className="text-xs font-bold text-red">۰۳ / راهنمای سریع نوار پایین</p>
              <h2 className="text-2xl font-black">همه‌چیز در یک نوار شناور</h2>
            </div>

            <div className="space-y-2.5">
              {[
                {
                  icon: Compass,
                  title: "ذائقه و کافئین",
                  desc: "آزمون ذائقه SCA، پیشنهاد قهوه، تقویم فنجان و نمودار نیمه‌عمر کافئین",
                },
                {
                  icon: Coffee,
                  title: "قهوه‌ها و رسپی‌ها",
                  desc: "دیتابیس رستری‌های ایرانی + ذخیره و تایمر زنده رسپی دم‌آوری",
                },
                {
                  icon: Plus,
                  title: "دکمه + استودیو استوری",
                  desc: "ساخت استوری کلکسیونی (تمبر، بلیط، فیش، بلند) + استیکر شفاف PNG",
                },
                {
                  icon: Store,
                  title: "کافه‌ها و کارت مهر دیجیتال",
                  desc: "ارزیابی سریع کافه‌ها + ثبت مهر دیجیتال با استوری و دریافت قهوه رایگان",
                },
                {
                  icon: Stamp,
                  title: "دفترچه تمبر",
                  desc: "چسباندن قهوه‌ها و کافه‌های محبوبت به‌شکل تمبر کلکسیونی",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="flex items-start gap-3.5 rounded-2xl bg-paper-tone p-3.5"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-paper text-red">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-ink">{item.title}</p>
                      <p className="mt-0.5 text-xs leading-5 text-ink-muted">{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Footer stepper + primary action */}
      <div className="space-y-4">
        <div className="flex items-center justify-center gap-2">
          {([0, 1, 2] as const).map((idx) => (
            <button
              key={idx}
              type="button"
              aria-label={`مرحله ${idx + 1}`}
              onClick={() => setStep(idx)}
              className={`h-2 rounded-full transition-all ${
                step === idx ? "w-8 bg-red" : "w-2 bg-ink/20"
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={advance}
          className="w-full rounded-2xl bg-ink py-4 text-sm font-extrabold text-paper transition active:scale-[0.99]"
        >
          {step < 2 ? "ادامه" : "شروع آزمون ذائقه SCA"}
        </button>
      </div>
    </div>
  );
}
