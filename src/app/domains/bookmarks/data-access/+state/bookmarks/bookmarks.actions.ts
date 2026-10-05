import type { Bookmark, FullBookmarkSettings } from "@app/types/bookmarks.types";
import type { ID } from "@app/types/common.types";
import type { Group } from "@app/types/groups.types";
import type { Update } from "@ngrx/entity";
import { createActionGroup, props } from "@ngrx/store";

export const BookmarksActions = createActionGroup({
  source: "Bookmarks/API",
  events: {
    "Load Bookmarks Success": props<{ bookmarks: Bookmark[] }>(),

    "Add Bookmark": props<{ title: string; url: string; groupId: string; settings?: FullBookmarkSettings }>(),
    "Add Bookmark Success": props<{ bookmark: Bookmark }>(),
    "Add Bookmark Failure": props<{ error: string }>(),
    "Add Bookmark Settings Failure": props<{ bookmarkId: ID; error: string }>(),

    "Add Bookmarks": props<{ urls: string[]; groupId: string }>(),
    "Add Bookmarks Success": props<{ bookmarks: Bookmark[] }>(),
    "Add Bookmarks Failure": props<{ error: string }>(),

    "Copy Bookmark": props<{ bookmarkId: string; newGroupId: string }>(),
    "Copy Bookmark Success": props<{ bookmark: Bookmark }>(),
    "Copy Bookmark Failure": props<{ error: string }>(),
    "Copy Bookmark Settings Failure": props<{ bookmarkId: ID; error: string }>(),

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
    "Move Bookmark Success": props<{ updatedGroups: Update<Group>[]; updatedBookmarks: Update<Bookmark>[] }>(),
    "Move Bookmark Failure": props<{ error: string }>(),

    "Remove Bookmark": props<{ bookmarkId: string; groupId: string }>(),
    "Remove Bookmark Success": props<{
      removedBookmarkId: string;
      updatedGroups: Update<Group>[];
      bookmarkSiblings: Update<Bookmark>[];
    }>(),
    "Remove Bookmark Failure": props<{ error: string }>(),

    "Bookmarks Sync Failure": props<{ error: string }>(),
  },
});
