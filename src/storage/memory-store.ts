import type {
  BrewRecipe,
  Cafe,
  CoffeeLot,
  DrinkLog,
  GreenBeanLot,
  LoyaltyCard,
  MagazineArticle,
  QuickReview,
  RestockOrder,
  ReviewTargetKind,
  Roastery,
  RoastProfileProposal,
  Stamp,
  StampTargetKind,
  Taster,
} from "../domain/types";
import {
  SEED_BREW_RECIPES,
  SEED_CAFES,
  SEED_COFFEE_LOTS,
  SEED_GREEN_BEAN_LOTS,
  SEED_MAGAZINE_ARTICLES,
  SEED_ROASTERIES,
} from "./seed";
import type { BloomyStore } from "./store";

export class MemoryBloomyStore implements BloomyStore {
  private readonly tasters = new Map<string, Taster>();
  private readonly drinkLogs: DrinkLog[] = [];
  private readonly stamps: Stamp[] = [];
  private readonly quickReviews: QuickReview[] = [];
  private readonly loyaltyCards = new Map<string, LoyaltyCard>();
  private readonly brewRecipes: BrewRecipe[] = [...SEED_BREW_RECIPES];
  private readonly roastProposals: RoastProfileProposal[] = [];
  private readonly restockOrders = new Map<string, RestockOrder>();

  listRoasteries(): readonly Roastery[] {
    return SEED_ROASTERIES;
  }

  listCoffeeLots(): readonly CoffeeLot[] {
    return SEED_COFFEE_LOTS;
  }

  listCafes(): readonly Cafe[] {
    return SEED_CAFES;
  }

  listMagazineArticles(): readonly MagazineArticle[] {
    return SEED_MAGAZINE_ARTICLES;
  }

  listGreenBeanLots(): readonly GreenBeanLot[] {
    return SEED_GREEN_BEAN_LOTS;
  }

  getTaster(tasterId: string): Taster | null {
    return this.tasters.get(tasterId) ?? null;
  }

  saveTaster(taster: Taster): void {
    this.tasters.set(taster.id, taster);
  }

  listDrinkLogs(tasterId: string): readonly DrinkLog[] {
    return this.drinkLogs
      .filter((log) => log.tasterId === tasterId)
      .sort((a, b) => Date.parse(b.consumedAtIso) - Date.parse(a.consumedAtIso));
  }

  insertDrinkLog(log: DrinkLog): void {
    this.drinkLogs.push(log);
  }

  deleteDrinkLog(tasterId: string, logId: string): boolean {
    const idx = this.drinkLogs.findIndex((l) => l.tasterId === tasterId && l.id === logId);
    if (idx === -1) return false;
    this.drinkLogs.splice(idx, 1);
    return true;
  }

  listStamps(tasterId: string): readonly Stamp[] {
    return this.stamps
      .filter((s) => s.tasterId === tasterId)
      .sort((a, b) => Date.parse(b.stampedAtIso) - Date.parse(a.stampedAtIso));
  }

  findStamp(tasterId: string, targetKind: StampTargetKind, targetId: string): Stamp | null {
    return (
      this.stamps.find(
        (s) => s.tasterId === tasterId && s.targetKind === targetKind && s.targetId === targetId,
      ) ?? null
    );
  }

  insertStamp(stamp: Stamp): void {
    this.stamps.push(stamp);
  }

  deleteStamp(tasterId: string, targetKind: StampTargetKind, targetId: string): boolean {
    const idx = this.stamps.findIndex(
      (s) => s.tasterId === tasterId && s.targetKind === targetKind && s.targetId === targetId,
    );
    if (idx === -1) return false;
    this.stamps.splice(idx, 1);
    return true;
  }

  listQuickReviews(targetKind?: ReviewTargetKind, targetId?: string): readonly QuickReview[] {
    return this.quickReviews
      .filter((r) => {
        if (targetKind && r.targetKind !== targetKind) return false;
        if (targetId && r.targetId !== targetId) return false;
        return true;
      })
      .sort((a, b) => Date.parse(b.createdAtIso) - Date.parse(a.createdAtIso));
  }

  insertQuickReview(review: QuickReview): void {
    this.quickReviews.push(review);
  }

  listLoyaltyCards(tasterId: string): readonly LoyaltyCard[] {
    return [...this.loyaltyCards.values()].filter((c) => c.tasterId === tasterId);
  }

  getLoyaltyCard(tasterId: string, cafeId: string): LoyaltyCard | null {
    return this.loyaltyCards.get(`${tasterId}::${cafeId}`) ?? null;
  }

  saveLoyaltyCard(card: LoyaltyCard): void {
    this.loyaltyCards.set(`${card.tasterId}::${card.cafeId}`, card);
  }

  listBrewRecipes(tasterId: string): readonly BrewRecipe[] {
    return this.brewRecipes
      .filter((r) => r.tasterId === null || r.tasterId === tasterId)
      .sort((a, b) => Date.parse(b.createdAtIso) - Date.parse(a.createdAtIso));
  }

  saveBrewRecipe(recipe: BrewRecipe): void {
    const idx = this.brewRecipes.findIndex((r) => r.id === recipe.id);
    if (idx === -1) {
      this.brewRecipes.push(recipe);
    } else {
      this.brewRecipes[idx] = recipe;
    }
  }

  listRoastProfileProposals(tasterId: string): readonly RoastProfileProposal[] {
    return this.roastProposals
      .filter((p) => p.tasterId === tasterId)
      .sort((a, b) => Date.parse(b.createdAtIso) - Date.parse(a.createdAtIso));
  }

  insertRoastProfileProposal(proposal: RoastProfileProposal): void {
    this.roastProposals.push(proposal);
  }

  listRestockOrders(tasterId: string): readonly RestockOrder[] {
    return [...this.restockOrders.values()]
      .filter((o) => o.tasterId === tasterId)
      .sort((a, b) => Date.parse(b.createdAtIso) - Date.parse(a.createdAtIso));
  }

  saveRestockOrder(order: RestockOrder): void {
    this.restockOrders.set(order.id, order);
  }
}
