import type { Bookmark, FullBookmarkSettings } from "@app/types/bookmarks";
import type { SortableGroupChild } from "@app/types/sortable";
import type { Update } from "@ngrx/entity";
import { createActionGroup, props } from "@ngrx/store";

export const BookmarksActions = createActionGroup({
  source: "Bookmarks/API",
  events: {
    "Load Bookmarks Success": props<{ bookmarks: Bookmark[] }>(),

    "Add Bookmark": props<{ title: string; url: string; groupId: string; settings: Partial<FullBookmarkSettings> }>(),
    "Add Bookmark Success": props<{ bookmark: Bookmark; settings: FullBookmarkSettings }>(),
    "Add Bookmark Failure": props<{ error: string }>(),

    "Update Bookmark": props<{ bookmarkId: string; update: Partial<Bookmark> }>(),
    "Update Bookmark Success": props<{ bookmark: Update<Bookmark> }>(),
    "Update Bookmark Failure": props<{ error: string }>(),

    "Move Bookmark": props<{
      bookmarkId: string;
      oldGroupId: string;
      newGroupId: string;
      fromIndex: number;
      toIndex: number;
    }>(),
    "Move Bookmark Success": props<{
      bookmarkId: string;
      oldGroupId: string;
      newGroupId: string;
      oldGroupChildren: SortableGroupChild[];
      newGroupChildren: SortableGroupChild[];
    }>(),
    "Move Bookmark Failure": props<{ error: string }>(),

    "Remove Bookmark": props<{ bookmarkId: string; groupId: string }>(),
    "Remove Bookmark Success": props<{ bookmarkId: string; groupId: string }>(),
    "Remove Bookmark Failure": props<{ error: string }>(),
  },
});
