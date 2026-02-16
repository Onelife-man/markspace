import type { Bookmark } from "@app/types/bookmarks";
import type { Update } from "@ngrx/entity";
import { createActionGroup, emptyProps, props } from "@ngrx/store";

export const BookmarksActions = createActionGroup({
  source: "Bookmarks/API",
  events: {
    // "Load Bookmarks": props<{ bookmarks: Bookmark[] }>(),
    "Load Bookmarks Success": props<{ bookmarks: Bookmark[] }>(),
    // "Load Bookmarks Failure": props<{ error: string }>(),

    "Add Bookmark": emptyProps(),
    "Add Bookmark Success": props<{ bookmark: Bookmark }>(),
    "Add Bookmark Failure": props<{ error: string }>(),

    "Update Bookmark": emptyProps(),
    "Update Bookmark Success": props<{ bookmark: Update<Bookmark> }>(),
    "Update Bookmark Failure": props<{ error: string }>(),

    "Delete Bookmark": emptyProps(),
    "Delete Bookmark Success": props<{ id: string }>(),
    "Delete Bookmark Failure": props<{ error: string }>(),

    "Clear Bookmarks": emptyProps(),
  },
});
