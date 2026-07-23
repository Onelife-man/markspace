import type { FaviconCacheEntry } from "@app/types/favicon.types";
import Dexie, { type EntityTable } from "dexie";

const db = new Dexie("MarkspaceFavicons") as Dexie & {
  favicons: EntityTable<FaviconCacheEntry, "id">;
};

db.version(1).stores({
  favicons: "++id, [url+size], url, size, timestamp, expiresAt",
});

export { db };
