import { GroupsActions } from "../groups/groups.actions";
import { PagesActions } from "../pages/pages.actions";
import { BookmarksActions } from "./bookmarks.actions";
import type { Bookmark } from "@app/types/bookmarks";
import { type EntityState, type EntityAdapter, createEntityAdapter, type Update } from "@ngrx/entity";
import { createFeature, createReducer, createSelector, on } from "@ngrx/store";

export const bookmarksFeatureKey = "bookmarks";

export interface State extends EntityState<Bookmark> {
  loading: boolean;
  loaded: boolean;
  error: string | null;
}

export const adapter: EntityAdapter<Bookmark> = createEntityAdapter<Bookmark>();

export const initialState: State = adapter.getInitialState({
  loading: false,
  loaded: false,
  error: null,
});

export const reducer = createReducer(
  initialState,
  // on(BookmarksActions.loadBookmarks, state => ({ ...state, loading: true, error: null })),
  on(BookmarksActions.loadBookmarksSuccess, (state, action) =>
    adapter.setAll(action.bookmarks, { ...state, loading: false, loaded: true }),
  ),
  // on(BookmarksActions.loadBookmarksFailure, (state, { error }) =>
  //   adapter.setAll([], { ...state, loading: false, loaded: false, error }),
  // ),

  on(BookmarksActions.addBookmark, state => ({ ...state, loading: true, error: null })),
  on(BookmarksActions.addBookmarkSuccess, (state, action) =>
    adapter.addOne(action.bookmark, { ...state, loading: false }),
  ),
  on(BookmarksActions.addBookmarkFailure, (state, { error }) => ({ ...state, loading: false, error })),

  on(BookmarksActions.updateBookmark, state => ({ ...state, loading: true, error: null })),
  on(BookmarksActions.updateBookmarkSuccess, (state, action) =>
    adapter.updateOne(action.bookmark, { ...state, loading: false }),
  ),
  on(BookmarksActions.updateBookmarkFailure, (state, { error }) => ({ ...state, loading: false, error })),

  on(BookmarksActions.moveBookmark, state => ({ ...state, loading: true, error: null })),
  on(BookmarksActions.moveBookmarkSuccess, (state, action) => {
    const { bookmarkId, oldParentId, newParentId, oldParentChildren, newParentChildren } = action;
    const update: Update<Bookmark>[] = [];

    for (const child of oldParentChildren) {
      if (state.entities[child.id]) {
        update.push({ id: child.id, changes: { index: child.index } });
      }
    }

    if (oldParentId !== newParentId) {
      for (const child of newParentChildren) {
        if (state.entities[child.id]) {
          update.push({ id: child.id, changes: { index: child.index } });
        }
      }
      update.push({ id: bookmarkId, changes: { parentId: newParentId } });
    }

    return adapter.updateMany(update, { ...state, loading: false });
  }),
  on(BookmarksActions.moveBookmarkFailure, (state, { error }) => ({ ...state, loading: false, error })),

  on(BookmarksActions.deleteBookmark, state => ({ ...state, loading: true, error: null })),
  on(BookmarksActions.deleteBookmarkSuccess, (state, action) =>
    adapter.removeOne(action.id, { ...state, loading: false }),
  ),
  on(BookmarksActions.deleteBookmarkFailure, (state, { error }) => ({ ...state, loading: false, error })),

  on(GroupsActions.copyGroupSuccess, (state, { bookmarks }) => adapter.addMany(bookmarks, state)),

  on(GroupsActions.moveGroupSuccess, (state, action) => {
    const { oldParentId, newParentId, oldParentChildren, newParentChildren } = action;
    const update: Update<Bookmark>[] = [];

    for (const child of oldParentChildren) {
      if (state.entities[child.id]) {
        update.push({ id: child.id, changes: { index: child.index } });
      }
    }

    if (oldParentId !== newParentId) {
      for (const child of newParentChildren) {
        if (state.entities[child.id]) {
          update.push({ id: child.id, changes: { index: child.index } });
        }
      }
    }
    return adapter.updateMany(update, state);
  }),

  on(GroupsActions.deleteGroupSuccess, (state, { nestedBookmarkIds }) => adapter.removeMany(nestedBookmarkIds, state)),

  on(PagesActions.duplicatePageSuccess, (state, { bookmarks }) => adapter.addMany(bookmarks, state)),

  on(PagesActions.deletePageSuccess, (state, { nestedBookmarkIds }) => adapter.removeMany(nestedBookmarkIds, state)),
);

export const bookmarksFeature = createFeature({
  name: bookmarksFeatureKey,
  reducer,
  extraSelectors: ({ selectBookmarksState, selectEntities }) => ({
    ...adapter.getSelectors(selectBookmarksState),
    selectBookmarks: (ids: string[]) => createSelector(selectEntities, bookmarks => ids.map(id => bookmarks[id])),
  }),
});

export const fromBookmarks = {
  selectIds: bookmarksFeature.selectIds,
  selectEntities: bookmarksFeature.selectEntities,
  selectAll: bookmarksFeature.selectAll,
  selectTotal: bookmarksFeature.selectTotal,
  selectLoading: bookmarksFeature.selectLoading,
  selectLoaded: bookmarksFeature.selectLoaded,
  selectError: bookmarksFeature.selectError,
  selectBookmarks: bookmarksFeature.selectBookmarks,
};
