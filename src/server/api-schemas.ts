import { z } from "zod";

export const brewMethodSchema = z.enum([
  "v60",
  "espresso",
  "aeropress",
  "chemex",
  "french_press",
  "moka_pot",
  "cold_brew",
]);

export const flavorFamilySchema = z.enum([
  "citrus",
  "berry",
  "floral",
  "chocolate",
  "caramel",
  "nutty",
]);

export const tasteQuizSchema = z.object({
  preferredBrewMethod: brewMethodSchema,
  acidityPreference: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]),
  bodyPreference: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]),
  roastPreference: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]),
  preferredFlavorFamilies: z.array(flavorFamilySchema).min(1).max(4),
  milkHabit: z.enum(["black", "sometimes_milk", "milk_forward"]),
});

export const tasterPatchSchema = z.object({
  onboardingCompleted: z.boolean().optional(),
  advancedModeEnabled: z.boolean().optional(),
  displayName: z.string().min(1).max(40).optional(),
  caffeineHalfLifeHours: z.number().min(2).max(10).optional(),
  bedtimeHour: z.number().int().min(0).max(23).optional(),
  sleepThresholdMg: z.number().min(10).max(150).optional(),
});

export const drinkLogSchema = z.object({
  drinkKind: z.enum(["espresso", "v60", "latte", "iced_brew", "matcha", "cold_brew"]),
  labelFa: z.string().max(60).optional(),
  caffeineMg: z.number().min(0).max(500).optional(),
  consumedAtIso: z.string().datetime().optional(),
  coffeeLotId: z.string().optional(),
  cafeId: z.string().optional(),
});

export const stampToggleSchema = z.object({
  targetKind: z.enum(["coffee_lot", "cafe"]),
  targetId: z.string().min(1),
});

export const quickReviewSchema = z.object({
  targetKind: z.enum(["cafe", "roastery"]),
  targetId: z.string().min(1),
  sentiment: z.enum(["positive", "negative"]),
  noteFa: z.string().max(240).optional(),
});

export const loyaltyActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("stamp"),
    cafeId: z.string().min(1),
    source: z.enum(["story_share", "cafe_code"]),
    codeInput: z.string().optional(),
  }),
  z.object({
    action: z.literal("redeem"),
    cafeId: z.string().min(1),
    threshold: z.union([z.literal(3), z.literal(5), z.literal(10)]),
  }),
]);

export const brewRecipeSchema = z.object({
  titleFa: z.string().min(2).max(80),
  brewMethod: brewMethodSchema,
  coffeeLotId: z.string().optional(),
  doseGrams: z.number().positive().max(200),
  waterGrams: z.number().positive().max(3000),
  grindSizeFa: z.string().min(1).max(60),
  waterTempCelsius: z.number().min(5).max(100),
  steps: z
    .array(
      z.object({
        startSecond: z.number().min(0),
        endSecond: z.number().positive(),
        waterGrams: z.number().min(0),
        labelFa: z.string().min(1).max(80),
      }),
    )
    .min(1)
    .max(12),
  notesFa: z.string().max(240).optional(),
});

export const brewRecipeUpdateSchema = brewRecipeSchema.extend({
  recipeId: z.string().min(1),
});

export const b2bActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("roast_proposal"),
    roasteryId: z.string().min(1),
    coffeeNameFa: z.string().min(2).max(80),
    targetDropTempC: z.number().min(180).max(230),
    developmentPercent: z.number().min(8).max(30),
    points: z
      .array(
        z.object({
          minute: z.number().min(0).max(25),
          tempCelsius: z.number().min(60).max(240),
          phaseFa: z.string().min(1).max(40),
        }),
      )
      .min(2)
      .max(10),
    notesFa: z.string().max(300),
  }),
  z.object({
    action: z.literal("create_restock"),
    buyerNameFa: z.string().min(2).max(80),
    lotTitleFa: z.string().min(2).max(100),
    lotKind: z.enum(["roasted", "green"]),
    quantityKg: z.number().positive().max(5000),
    requestedDateFa: z.string().min(2).max(40),
  }),
  z.object({
    action: z.literal("update_restock_status"),
    orderId: z.string().min(1),
    status: z.enum(["pending", "confirmed", "shipped"]),
  }),
]);
