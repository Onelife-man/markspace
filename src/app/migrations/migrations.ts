import { migration1 } from "./migration-1";
import { migration2 } from "./migration-2";
import type { Migration } from "@app/types/migrations.types";

export const MIGRATIONS: Migration[] = [migration1, migration2];
