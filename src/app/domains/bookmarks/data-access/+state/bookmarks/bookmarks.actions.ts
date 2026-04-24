import type { Bookmark } from "@app/types/bookmarks";
import type { SortableGroupChild } from "@app/types/sortable";
import type { Update } from "@ngrx/entity";
import { createActionGroup, props } from "@ngrx/store";

export const BookmarksActions = createActionGroup({
  source: "Bookmarks/API",
  events: {
    "Load Bookmarks Success": props<{ bookmarks: Bookmark[] }>(),

    "Add Bookmark": props<{ title: string; url: string; parentId: string }>(),
    "Add Bookmark Success": props<{ bookmark: Bookmark }>(),
    "Add Bookmark Failure": props<{ error: string }>(),

    "Update Bookmark": props<{ bookmarkId: string; update: Partial<Bookmark> }>(),
    "Update Bookmark Success": props<{ bookmark: Update<Bookmark> }>(),
    "Update Bookmark Failure": props<{ error: string }>(),

    "Move Bookmark": props<{
      bookmarkId: string;
      oldParentId: string;
      newParentId: string;
      fromIndex: number;
      toIndex: number;
    }>(),
    "Move Bookmark Success": props<{
      bookmarkId: string;
      oldParentId: string;
      newParentId: string;
      oldParentChildren: SortableGroupChild[];
      newParentChildren: SortableGroupChild[];
    }>(),
    "Move Bookmark Failure": props<{ error: string }>(),

    "Remove Bookmark": props<{ id: string }>(),
    "Remove Bookmark Success": props<{ id: string }>(),
    "Remove Bookmark Failure": props<{ error: string }>(),
  },
});
