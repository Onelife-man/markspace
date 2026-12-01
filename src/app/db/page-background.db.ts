import type { PageBackground } from "@app/types/page-background.types";
import Dexie, { type EntityTable } from "dexie";

const db = new Dexie("MarkspacePageBg") as Dexie & { backgrounds: EntityTable<PageBackground, "pageId"> };

db.version(1).stores({ backgrounds: "pageId, updatedAt" });

export { db };
