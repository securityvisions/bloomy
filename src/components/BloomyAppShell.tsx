"use client";

import { useState } from "react";
import type { NewBrewRecipeInput } from "@/domain/brew-recipe-engine";
import type { DrinkKind, RestockOrderStatus, TasteQuizAnswers } from "@/domain/types";
import type { BloomyBootstrapSnapshot } from "@/service/bloomy-service";
import { FloatingMatteDock, type PrimaryTab } from "./BloomyMark";
import { CafeDirectoryView } from "./CafeDirectoryView";
import { CoffeeCatalogView } from "./CoffeeCatalogView";
import { HomeHub } from "./HomeHub";
import { AdvancedB2BOverlay, MagazineOverlay } from "./MagazineAndB2BView";
import { OnboardingFlow } from "./OnboardingFlow";
import { StampAlbumView } from "./StampAlbumView";
import { StoryStudioModal } from "./StoryStudioModal";

export function BloomyAppShell({
  initialSnapshot,
}: {
  readonly initialSnapshot: BloomyBootstrapSnapshot;
}) {
  const [snapshot, setSnapshot] = useState<BloomyBootstrapSnapshot>(initialSnapshot);
  const [activeTab, setActiveTab] = useState<PrimaryTab>("home");
  const [homeInitialSection, setHomeInitialSection] = useState<"match" | "quiz" | undefined>(
    undefined,
  );
  const [coffeeInitialSubTab, setCoffeeInitialSubTab] = useState<"lots" | "recipes">("lots");
  const [coffeeInitialRecipeId, setCoffeeInitialRecipeId] = useState<string | undefined>(undefined);
  const [overlay, setOverlay] = useState<"none" | "magazine" | "b2b">("none");
  const [storyOpen, setStoryOpen] = useState(false);
  const [storyCoffeeId, setStoryCoffeeId] = useState<string | undefined>(undefined);
  const [storyCafeId, setStoryCafeId] = useState<string | undefined>(undefined);
  const [toast, setToast] = useState<string | null>(null);

  function showToast(message: string) {
    setToast(message);
    setTimeout(() => setToast((curr) => (curr === message ? null : curr)), 2600);
  }

  async function apiRequest<T>(url: string, init: RequestInit): Promise<T | null> {
    const res = await fetch(url, {
      ...init,
      headers: { "Content-Type": "application/json", ...(init.headers ?? {}) },
    });
    const data = await res.json();
    if (!res.ok) {
      showToast((data as { error?: string }).error ?? "خطا در ارتباط با سرور");
      return null;
    }
    return data as T;
  }

  async function handleFinishOnboarding(startQuizImmediately: boolean) {
    const updated = await apiRequest<BloomyBootstrapSnapshot>("/api/taster", {
      method: "PATCH",
      body: JSON.stringify({ onboardingCompleted: true }),
    });
    if (updated) {
      setSnapshot(updated);
      setHomeInitialSection(startQuizImmediately ? "quiz" : "match");
    }
  }

  async function handleSubmitQuiz(answers: TasteQuizAnswers) {
    const updated = await apiRequest<BloomyBootstrapSnapshot>("/api/quiz", {
      method: "POST",
      body: JSON.stringify(answers),
    });
    if (updated) {
      setSnapshot(updated);
      showToast("ذائقه‌ات تحلیل شد — بهترین قهوه‌ها آماده است!");
    }
  }

  async function handleLogDrink(input: {
    drinkKind: DrinkKind;
    coffeeLotId?: string;
    cafeId?: string;
    consumedAtIso?: string;
  }) {
    const updated = await apiRequest<BloomyBootstrapSnapshot>("/api/drinks", {
      method: "POST",
      body: JSON.stringify(input),
    });
    if (updated) {
      setSnapshot(updated);
      showToast("فنجان جدید در تقویم و نمودار کافئین ثبت شد.");
    }
  }

  async function handleDeleteDrink(logId: string) {
    const updated = await apiRequest<BloomyBootstrapSnapshot>("/api/drinks", {
      method: "DELETE",
      body: JSON.stringify({ logId }),
    });
    if (updated) {
      setSnapshot(updated);
      showToast("نوشیدنی از تاریخچه حذف شد.");
    }
  }

  async function handleUpdateCaffeineSettings(patch: {
    caffeineHalfLifeHours?: number;
    bedtimeHour?: number;
  }) {
    const updated = await apiRequest<BloomyBootstrapSnapshot>("/api/taster", {
      method: "PATCH",
      body: JSON.stringify(patch),
    });
    if (updated) setSnapshot(updated);
  }

  async function handleToggleStamp(targetKind: "coffee_lot" | "cafe", targetId: string) {
    const data = await apiRequest<{ stamped: boolean; snapshot: BloomyBootstrapSnapshot }>(
      "/api/stamps",
      {
        method: "POST",
        body: JSON.stringify({ targetKind, targetId }),
      },
    );
    if (data) {
      setSnapshot(data.snapshot);
      showToast(data.stamped ? "به دفترچه تمبر چسبانده شد!" : "از دفترچه تمبر برداشته شد.");
    }
  }

  async function handleSubmitReview(
    targetKind: "cafe" | "roastery",
    targetId: string,
    sentiment: "positive" | "negative",
    noteFa?: string,
  ) {
    const updated = await apiRequest<BloomyBootstrapSnapshot>("/api/reviews", {
      method: "POST",
      body: JSON.stringify({ targetKind, targetId, sentiment, noteFa }),
    });
    if (updated) {
      setSnapshot(updated);
      showToast("ارزیابی سریع تو ثبت شد — مرسی!");
    }
  }

  async function handleAwardLoyaltyStamp(
    cafeId: string,
    source: "story_share" | "cafe_code",
    codeInput?: string,
  ) {
    const data = await apiRequest<{
      newlyUnlocked: readonly number[];
      snapshot: BloomyBootstrapSnapshot;
    }>("/api/loyalty", {
      method: "POST",
      body: JSON.stringify({ action: "stamp", cafeId, source, codeInput }),
    });
    if (data) {
      setSnapshot(data.snapshot);
      showToast(
        data.newlyUnlocked.length > 0
          ? "مهر جدید خورد و یک جایزه تازه باز شد!"
          : "مهر دیجیتال جدید روی کارت کافه ثبت شد!",
      );
    }
  }

  async function handleRedeemLoyalty(cafeId: string, threshold: 3 | 5 | 10) {
    const data = await apiRequest<{ snapshot: BloomyBootstrapSnapshot }>("/api/loyalty", {
      method: "POST",
      body: JSON.stringify({ action: "redeem", cafeId, threshold }),
    });
    if (data) {
      setSnapshot(data.snapshot);
      showToast("جایزه کارت مهر با موفقیت فعال شد — نوش جان!");
    }
  }

  async function handleSaveRecipe(input: NewBrewRecipeInput) {
    const updated = await apiRequest<BloomyBootstrapSnapshot>("/api/recipes", {
      method: "POST",
      body: JSON.stringify(input),
    });
    if (updated) {
      setSnapshot(updated);
      showToast("رسپی دم‌آوری جدید ذخیره شد.");
    }
  }

  async function handleUpdateRecipe(recipeId: string, input: NewBrewRecipeInput) {
    const updated = await apiRequest<BloomyBootstrapSnapshot>("/api/recipes", {
      method: "PATCH",
      body: JSON.stringify({ recipeId, ...input }),
    });
    if (updated) {
      setSnapshot(updated);
      showToast("رسپی دم‌آوری ویرایش شد.");
    }
  }

  async function handleToggleAdvancedMode(enabled: boolean) {
    const updated = await apiRequest<BloomyBootstrapSnapshot>("/api/taster", {
      method: "PATCH",
      body: JSON.stringify({ advancedModeEnabled: enabled }),
    });
    if (updated) {
      setSnapshot(updated);
      showToast(enabled ? "حالت حرفه‌ای B2B فعال شد." : "حالت حرفه‌ای غیرفعال شد.");
    }
  }

  async function handleSubmitRoastProposal(input: {
    roasteryId: string;
    coffeeNameFa: string;
    targetDropTempC: number;
    developmentPercent: number;
    points: readonly { minute: number; tempCelsius: number; phaseFa: string }[];
    notesFa: string;
  }) {
    const updated = await apiRequest<BloomyBootstrapSnapshot>("/api/b2b", {
      method: "POST",
      body: JSON.stringify({ action: "roast_proposal", ...input }),
    });
    if (updated) {
      setSnapshot(updated);
      showToast("پیشنهاد پروفایل رُست برای رُستری ارسال شد.");
    }
  }

  async function handleCreateRestockOrder(input: {
    buyerNameFa: string;
    lotTitleFa: string;
    lotKind: "roasted" | "green";
    quantityKg: number;
    requestedDateFa: string;
  }) {
    const updated = await apiRequest<BloomyBootstrapSnapshot>("/api/b2b", {
      method: "POST",
      body: JSON.stringify({ action: "create_restock", ...input }),
    });
    if (updated) {
      setSnapshot(updated);
      showToast("سفارش جدید در پنل Supply & Restock ثبت شد.");
    }
  }

  async function handleUpdateRestockStatus(orderId: string, status: RestockOrderStatus) {
    const updated = await apiRequest<BloomyBootstrapSnapshot>("/api/b2b", {
      method: "POST",
      body: JSON.stringify({ action: "update_restock_status", orderId, status }),
    });
    if (updated) {
      setSnapshot(updated);
      showToast("وضعیت سفارش به‌روزرسانی شد.");
    }
  }

  // Mobile-first centered editorial phone frame on desktop, full edge-to-edge on mobile
  return (
    <div className="flex min-h-dvh justify-center">
      <main className="paper-grain relative min-h-dvh w-full max-w-[432px] bg-paper shadow-[0_0_60px_rgba(23,22,21,0.12)]">
        {!snapshot.taster.onboardingCompleted ? (
          <OnboardingFlow onFinish={handleFinishOnboarding} />
        ) : (
          <div className="px-4 pt-3">
            {overlay === "magazine" ? (
              <MagazineOverlay
                snapshot={snapshot}
                onClose={() => setOverlay("none")}
                onOpenRecipe={(recipeId) => {
                  setOverlay("none");
                  setCoffeeInitialSubTab("recipes");
                  setCoffeeInitialRecipeId(recipeId);
                  setActiveTab("coffees");
                }}
              />
            ) : overlay === "b2b" ? (
              <AdvancedB2BOverlay
                snapshot={snapshot}
                onClose={() => setOverlay("none")}
                onToggleAdvancedMode={handleToggleAdvancedMode}
                onSubmitRoastProposal={handleSubmitRoastProposal}
                onCreateRestockOrder={handleCreateRestockOrder}
                onUpdateRestockStatus={handleUpdateRestockStatus}
              />
            ) : activeTab === "home" ? (
              <HomeHub
                snapshot={snapshot}
                initialSection={homeInitialSection}
                onSubmitQuiz={handleSubmitQuiz}
                onLogDrink={handleLogDrink}
                onDeleteDrink={handleDeleteDrink}
                onUpdateCaffeineSettings={handleUpdateCaffeineSettings}
                onToggleStamp={handleToggleStamp}
                onOpenMagazine={() => setOverlay("magazine")}
                onOpenAdvancedB2B={() => setOverlay("b2b")}
                onOpenStoryWithCoffee={(id) => {
                  setStoryCoffeeId(id);
                  setStoryOpen(true);
                }}
              />
            ) : activeTab === "coffees" ? (
              <CoffeeCatalogView
                snapshot={snapshot}
                initialSubTab={coffeeInitialSubTab}
                initialRecipeId={coffeeInitialRecipeId}
                onToggleStamp={handleToggleStamp}
                onSubmitReview={handleSubmitReview}
                onSaveRecipe={handleSaveRecipe}
                onUpdateRecipe={handleUpdateRecipe}
                onOpenStoryWithCoffee={(id) => {
                  setStoryCoffeeId(id);
                  setStoryOpen(true);
                }}
              />
            ) : activeTab === "cafes" ? (
              <CafeDirectoryView
                snapshot={snapshot}
                onToggleStamp={handleToggleStamp}
                onSubmitReview={handleSubmitReview}
                onAwardLoyaltyStamp={handleAwardLoyaltyStamp}
                onRedeemLoyalty={handleRedeemLoyalty}
                onOpenStoryWithCafe={(id) => {
                  setStoryCafeId(id);
                  setStoryOpen(true);
                }}
              />
            ) : (
              <StampAlbumView
                snapshot={snapshot}
                onToggleStamp={handleToggleStamp}
                onOpenStoryWithCoffee={(id) => {
                  setStoryCoffeeId(id);
                  setStoryOpen(true);
                }}
                onNavigateExplore={() => {
                  setCoffeeInitialSubTab("lots");
                  setActiveTab("coffees");
                }}
              />
            )}

            <FloatingMatteDock
              activeTab={activeTab}
              stampCount={snapshot.stamps.length}
              onSelectTab={(tab) => {
                setOverlay("none");
                setActiveTab(tab);
              }}
              onOpenStoryStudio={() => setStoryOpen(true)}
            />
          </div>
        )}

        {storyOpen && (
          <StoryStudioModal
            snapshot={snapshot}
            initialCoffeeLotId={storyCoffeeId}
            initialCafeId={storyCafeId}
            onClose={() => setStoryOpen(false)}
            onAwardLoyaltyFromStory={(cafeId) => handleAwardLoyaltyStamp(cafeId, "story_share")}
          />
        )}

        {toast && (
          <div className="fixed top-4 left-1/2 z-50 -translate-x-1/2 rounded-full bg-charcoal px-4 py-2 text-xs font-extrabold text-paper shadow-lg ring-1 ring-red/50">
            {toast}
          </div>
        )}
      </main>
    </div>
  );
}
