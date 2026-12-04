import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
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

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function parseStoredJson<T>(
  raw: unknown,
  guard: (candidate: Record<string, unknown>) => boolean,
  label: string,
): T {
  if (!isRecord(raw) || typeof raw.payload_json !== "string") {
    throw new Error(`Invalid SQLite row shape for ${label}`);
  }
  const parsed: unknown = JSON.parse(raw.payload_json);
  if (!isRecord(parsed) || !guard(parsed)) {
    throw new Error(`Corrupted JSON payload for ${label}`);
  }
  return parsed as unknown as T;
}

function parseStampRow(raw: unknown): Stamp {
  if (
    !isRecord(raw) ||
    typeof raw.id !== "string" ||
    typeof raw.taster_id !== "string" ||
    (raw.target_kind !== "coffee_lot" && raw.target_kind !== "cafe") ||
    typeof raw.target_id !== "string" ||
    typeof raw.stamped_at_iso !== "string"
  ) {
    throw new Error("Invalid SQLite row shape for Stamp");
  }
  return {
    id: raw.id,
    tasterId: raw.taster_id,
    targetKind: raw.target_kind,
    targetId: raw.target_id,
    stampedAtIso: raw.stamped_at_iso,
  };
}

export class SqliteBloomyStore implements BloomyStore {
  private readonly db: DatabaseSync;

  constructor(filePath: string) {
    if (filePath !== ":memory:") {
      fs.mkdirSync(path.dirname(filePath), { recursive: true });
    }
    this.db = new DatabaseSync(filePath);
    this.db.exec(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS tasters (
        id TEXT PRIMARY KEY,
        payload_json TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS drink_logs (
        id TEXT PRIMARY KEY,
        taster_id TEXT NOT NULL,
        consumed_at_iso TEXT NOT NULL,
        payload_json TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS stamps (
        id TEXT PRIMARY KEY,
        taster_id TEXT NOT NULL,
        target_kind TEXT NOT NULL,
        target_id TEXT NOT NULL,
        stamped_at_iso TEXT NOT NULL,
        UNIQUE(taster_id, target_kind, target_id)
      );
      CREATE TABLE IF NOT EXISTS quick_reviews (
        id TEXT PRIMARY KEY,
        target_kind TEXT NOT NULL,
        target_id TEXT NOT NULL,
        created_at_iso TEXT NOT NULL,
        payload_json TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS loyalty_cards (
        taster_id TEXT NOT NULL,
        cafe_id TEXT NOT NULL,
        payload_json TEXT NOT NULL,
        PRIMARY KEY (taster_id, cafe_id)
      );
      CREATE TABLE IF NOT EXISTS brew_recipes (
        id TEXT PRIMARY KEY,
        taster_id TEXT,
        created_at_iso TEXT NOT NULL,
        payload_json TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS roast_proposals (
        id TEXT PRIMARY KEY,
        taster_id TEXT NOT NULL,
        created_at_iso TEXT NOT NULL,
        payload_json TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS restock_orders (
        id TEXT PRIMARY KEY,
        taster_id TEXT NOT NULL,
        created_at_iso TEXT NOT NULL,
        payload_json TEXT NOT NULL
      );
    `);

    const upsertSeedRecipe = this.db.prepare(`
      INSERT OR IGNORE INTO brew_recipes (id, taster_id, created_at_iso, payload_json)
      VALUES (?, ?, ?, ?)
    `);
    for (const recipe of SEED_BREW_RECIPES) {
      upsertSeedRecipe.run(recipe.id, null, recipe.createdAtIso, JSON.stringify(recipe));
    }
  }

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
    const row = this.db.prepare("SELECT payload_json FROM tasters WHERE id = ?").get(tasterId);
    if (!row) return null;
    return parseStoredJson<Taster>(
      row,
      (p) => typeof p.id === "string" && typeof p.onboardingCompleted === "boolean",
      "Taster",
    );
  }

  saveTaster(taster: Taster): void {
    this.db
      .prepare(
        `INSERT INTO tasters (id, payload_json) VALUES (?, ?)
         ON CONFLICT(id) DO UPDATE SET payload_json = excluded.payload_json`,
      )
      .run(taster.id, JSON.stringify(taster));
  }

  listDrinkLogs(tasterId: string): readonly DrinkLog[] {
    const rows = this.db
      .prepare(
        "SELECT payload_json FROM drink_logs WHERE taster_id = ? ORDER BY consumed_at_iso DESC",
      )
      .all(tasterId);
    return rows.map((row) =>
      parseStoredJson<DrinkLog>(
        row,
        (p) => typeof p.id === "string" && typeof p.caffeineMg === "number",
        "DrinkLog",
      ),
    );
  }

  insertDrinkLog(log: DrinkLog): void {
    this.db
      .prepare(
        "INSERT INTO drink_logs (id, taster_id, consumed_at_iso, payload_json) VALUES (?, ?, ?, ?)",
      )
      .run(log.id, log.tasterId, log.consumedAtIso, JSON.stringify(log));
  }

  deleteDrinkLog(tasterId: string, logId: string): boolean {
    const result = this.db
      .prepare("DELETE FROM drink_logs WHERE taster_id = ? AND id = ?")
      .run(tasterId, logId);
    return Number(result.changes) > 0;
  }

  listStamps(tasterId: string): readonly Stamp[] {
    const rows = this.db
      .prepare(
        "SELECT id, taster_id, target_kind, target_id, stamped_at_iso FROM stamps WHERE taster_id = ? ORDER BY stamped_at_iso DESC",
      )
      .all(tasterId);
    return rows.map(parseStampRow);
  }

  findStamp(tasterId: string, targetKind: StampTargetKind, targetId: string): Stamp | null {
    const row = this.db
      .prepare(
        "SELECT id, taster_id, target_kind, target_id, stamped_at_iso FROM stamps WHERE taster_id = ? AND target_kind = ? AND target_id = ?",
      )
      .get(tasterId, targetKind, targetId);
    return row ? parseStampRow(row) : null;
  }

  insertStamp(stamp: Stamp): void {
    this.db
      .prepare(
        "INSERT OR IGNORE INTO stamps (id, taster_id, target_kind, target_id, stamped_at_iso) VALUES (?, ?, ?, ?, ?)",
      )
      .run(stamp.id, stamp.tasterId, stamp.targetKind, stamp.targetId, stamp.stampedAtIso);
  }

  deleteStamp(tasterId: string, targetKind: StampTargetKind, targetId: string): boolean {
    const result = this.db
      .prepare("DELETE FROM stamps WHERE taster_id = ? AND target_kind = ? AND target_id = ?")
      .run(tasterId, targetKind, targetId);
    return Number(result.changes) > 0;
  }

  listQuickReviews(targetKind?: ReviewTargetKind, targetId?: string): readonly QuickReview[] {
    const rows =
      targetKind && targetId
        ? this.db
            .prepare(
              "SELECT payload_json FROM quick_reviews WHERE target_kind = ? AND target_id = ? ORDER BY created_at_iso DESC",
            )
            .all(targetKind, targetId)
        : targetKind
          ? this.db
              .prepare(
                "SELECT payload_json FROM quick_reviews WHERE target_kind = ? ORDER BY created_at_iso DESC",
              )
              .all(targetKind)
          : this.db
              .prepare("SELECT payload_json FROM quick_reviews ORDER BY created_at_iso DESC")
              .all();

    return rows.map((row) =>
      parseStoredJson<QuickReview>(
        row,
        (p) => typeof p.id === "string" && (p.sentiment === "positive" || p.sentiment === "negative"),
        "QuickReview",
      ),
    );
  }

  insertQuickReview(review: QuickReview): void {
    this.db
      .prepare(
        "INSERT INTO quick_reviews (id, target_kind, target_id, created_at_iso, payload_json) VALUES (?, ?, ?, ?, ?)",
      )
      .run(
        review.id,
        review.targetKind,
        review.targetId,
        review.createdAtIso,
        JSON.stringify(review),
      );
  }

  listLoyaltyCards(tasterId: string): readonly LoyaltyCard[] {
    const rows = this.db
      .prepare("SELECT payload_json FROM loyalty_cards WHERE taster_id = ?")
      .all(tasterId);
    return rows.map((row) =>
      parseStoredJson<LoyaltyCard>(
        row,
        (p) => typeof p.cafeId === "string" && typeof p.stampCount === "number",
        "LoyaltyCard",
      ),
    );
  }

  getLoyaltyCard(tasterId: string, cafeId: string): LoyaltyCard | null {
    const row = this.db
      .prepare("SELECT payload_json FROM loyalty_cards WHERE taster_id = ? AND cafe_id = ?")
      .get(tasterId, cafeId);
    if (!row) return null;
    return parseStoredJson<LoyaltyCard>(
      row,
      (p) => typeof p.cafeId === "string" && typeof p.stampCount === "number",
      "LoyaltyCard",
    );
  }

  saveLoyaltyCard(card: LoyaltyCard): void {
    this.db
      .prepare(
        `INSERT INTO loyalty_cards (taster_id, cafe_id, payload_json) VALUES (?, ?, ?)
         ON CONFLICT(taster_id, cafe_id) DO UPDATE SET payload_json = excluded.payload_json`,
      )
      .run(card.tasterId, card.cafeId, JSON.stringify(card));
  }

  listBrewRecipes(tasterId: string): readonly BrewRecipe[] {
    const rows = this.db
      .prepare(
        "SELECT payload_json FROM brew_recipes WHERE taster_id IS NULL OR taster_id = ? ORDER BY created_at_iso DESC",
      )
      .all(tasterId);
    return rows.map((row) =>
      parseStoredJson<BrewRecipe>(
        row,
        (p) => typeof p.id === "string" && typeof p.titleFa === "string" && Array.isArray(p.steps),
        "BrewRecipe",
      ),
    );
  }

  saveBrewRecipe(recipe: BrewRecipe): void {
    this.db
      .prepare(
        `INSERT INTO brew_recipes (id, taster_id, created_at_iso, payload_json) VALUES (?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET payload_json = excluded.payload_json`,
      )
      .run(recipe.id, recipe.tasterId, recipe.createdAtIso, JSON.stringify(recipe));
  }

  listRoastProfileProposals(tasterId: string): readonly RoastProfileProposal[] {
    const rows = this.db
      .prepare(
        "SELECT payload_json FROM roast_proposals WHERE taster_id = ? ORDER BY created_at_iso DESC",
      )
      .all(tasterId);
    return rows.map((row) =>
      parseStoredJson<RoastProfileProposal>(
        row,
        (p) => typeof p.id === "string" && typeof p.roasteryId === "string",
        "RoastProfileProposal",
      ),
    );
  }

  insertRoastProfileProposal(proposal: RoastProfileProposal): void {
    this.db
      .prepare(
        "INSERT INTO roast_proposals (id, taster_id, created_at_iso, payload_json) VALUES (?, ?, ?, ?)",
      )
      .run(proposal.id, proposal.tasterId, proposal.createdAtIso, JSON.stringify(proposal));
  }

  listRestockOrders(tasterId: string): readonly RestockOrder[] {
    const rows = this.db
      .prepare(
        "SELECT payload_json FROM restock_orders WHERE taster_id = ? ORDER BY created_at_iso DESC",
      )
      .all(tasterId);
    return rows.map((row) =>
      parseStoredJson<RestockOrder>(
        row,
        (p) => typeof p.id === "string" && typeof p.quantityKg === "number",
        "RestockOrder",
      ),
    );
  }

  saveRestockOrder(order: RestockOrder): void {
    this.db
      .prepare(
        `INSERT INTO restock_orders (id, taster_id, created_at_iso, payload_json) VALUES (?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET payload_json = excluded.payload_json`,
      )
      .run(order.id, order.tasterId, order.createdAtIso, JSON.stringify(order));
  }
}
