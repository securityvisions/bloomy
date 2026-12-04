import path from "node:path";
import { createBloomyService, type BloomyService } from "../service/bloomy-service";
import { SqliteBloomyStore } from "../storage/sqlite-store";

declare global {
  // eslint-disable-next-line no-var
  var __bloomyServiceSingleton: BloomyService | undefined;
}

export function getBloomyService(): BloomyService {
  if (!globalThis.__bloomyServiceSingleton) {
    const dbPath =
      process.env.BLOOMY_DB_PATH ?? path.join(process.cwd(), "data", "bloomy.db");
    const store = new SqliteBloomyStore(dbPath);
    globalThis.__bloomyServiceSingleton = createBloomyService({ store });
  }
  return globalThis.__bloomyServiceSingleton;
}
