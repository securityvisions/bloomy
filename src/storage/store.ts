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

export interface BloomyStore {
  // Catalog (pre-seeded Iranian specialty ecosystem)
  listRoasteries(): readonly Roastery[];
  listCoffeeLots(): readonly CoffeeLot[];
  listCafes(): readonly Cafe[];
  listMagazineArticles(): readonly MagazineArticle[];
  listGreenBeanLots(): readonly GreenBeanLot[];

  // Taster
  getTaster(tasterId: string): Taster | null;
  saveTaster(taster: Taster): void;

  // DrinkLogs
  listDrinkLogs(tasterId: string): readonly DrinkLog[];
  insertDrinkLog(log: DrinkLog): void;
  deleteDrinkLog(tasterId: string, logId: string): boolean;

  // Stamps (StampAlbum)
  listStamps(tasterId: string): readonly Stamp[];
  findStamp(tasterId: string, targetKind: StampTargetKind, targetId: string): Stamp | null;
  insertStamp(stamp: Stamp): void;
  deleteStamp(tasterId: string, targetKind: StampTargetKind, targetId: string): boolean;

  // QuickReviews
  listQuickReviews(targetKind?: ReviewTargetKind, targetId?: string): readonly QuickReview[];
  insertQuickReview(review: QuickReview): void;

  // LoyaltyCards
  listLoyaltyCards(tasterId: string): readonly LoyaltyCard[];
  getLoyaltyCard(tasterId: string, cafeId: string): LoyaltyCard | null;
  saveLoyaltyCard(card: LoyaltyCard): void;

  // BrewRecipes
  listBrewRecipes(tasterId: string): readonly BrewRecipe[];
  insertBrewRecipe(recipe: BrewRecipe): void;

  // Advanced Mode B2B
  listRoastProfileProposals(tasterId: string): readonly RoastProfileProposal[];
  insertRoastProfileProposal(proposal: RoastProfileProposal): void;
  listRestockOrders(tasterId: string): readonly RestockOrder[];
  saveRestockOrder(order: RestockOrder): void;
}
