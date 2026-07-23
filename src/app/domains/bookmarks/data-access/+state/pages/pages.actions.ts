import type { Bookmark } from "@app/types/bookmarks.types";
import type { Column } from "@app/types/columns.types";
import type { Group } from "@app/types/groups.types";
import type { Page } from "@app/types/pages.types";
import type { Update } from "@ngrx/entity";
import { createActionGroup, props } from "@ngrx/store";

export const PagesActions = createActionGroup({
  source: "Pages/API",
  events: {
    "Load Pages Success": props<{ pages: Page[] }>(),

    "Add Page": props<{ title: string }>(),
    "Add Page Success": props<{ page: Page; columns: Column[] }>(),
    "Add Page Failure": props<{ error: string }>(),

    "Duplicate Page": props<{ pageId: string }>(),
    "Duplicate Page Success": props<{ page: Page; columns: Column[]; groups: Group[]; bookmarks: Bookmark[] }>(),
    "Duplicate Page Failure": props<{ error: string }>(),

    "Update Page": props<{ pageId: string; update: Partial<Page> }>(),
    "Update Page Success": props<{ page: Update<Page> }>(),
    "Update Page Failure": props<{ error: string }>(),

    "Move Page": props<{ pageId: string; fromIndex: number; toIndex: number }>(),
    "Move Page Success": props<{ updatedPages: Update<Page>[] }>(),
    "Move Page Failure": props<{ error: string }>(),

    "Remove Page": props<{ pageId: string }>(),
    "Remove Page Success": props<{
      pageId: string;
      nestedColumnIds: string[];
      nestedGroupIds: string[];
      nestedBookmarkIds: string[];
    }>(),
    "Remove Page Failure": props<{ error: string }>(),
  },
});
