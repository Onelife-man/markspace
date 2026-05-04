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
  on(BookmarksActions.loadBookmarksSuccess, (state, action) =>
    adapter.setAll(action.bookmarks, { ...state, loading: false, loaded: true }),
  ),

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
    const { bookmarkId, oldGroupId, newGroupId, oldGroupChildren, newGroupChildren } = action;
    const update: Update<Bookmark>[] = [];

    for (const child of oldGroupChildren) {
      if (state.entities[child.id]) {
        update.push({ id: child.id, changes: { index: child.index } });
      }
    }

    if (oldGroupId !== newGroupId) {
      for (const child of newGroupChildren) {
        if (state.entities[child.id]) {
          update.push({ id: child.id, changes: { index: child.index } });
        }
      }
      update.push({ id: bookmarkId, changes: { parentId: newGroupId } });
    }

    return adapter.updateMany(update, { ...state, loading: false });
  }),
  on(BookmarksActions.moveBookmarkFailure, (state, { error }) => ({ ...state, loading: false, error })),

  on(BookmarksActions.removeBookmark, state => ({ ...state, loading: true, error: null })),
  on(BookmarksActions.removeBookmarkSuccess, (state, action) =>
    adapter.removeOne(action.bookmarkId, { ...state, loading: false }),
  ),
  on(BookmarksActions.removeBookmarkFailure, (state, { error }) => ({ ...state, loading: false, error })),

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

  on(GroupsActions.removeGroupSuccess, (state, { nestedBookmarkIds }) => adapter.removeMany(nestedBookmarkIds, state)),

  on(PagesActions.duplicatePageSuccess, (state, { bookmarks }) => adapter.addMany(bookmarks, state)),

  on(PagesActions.removePageSuccess, (state, { nestedBookmarkIds }) => adapter.removeMany(nestedBookmarkIds, state)),
);

export const bookmarksFeature = createFeature({
  name: bookmarksFeatureKey,
  reducer,
  extraSelectors: ({ selectBookmarksState, selectEntities }) => {
    const selectors = adapter.getSelectors(selectBookmarksState);

    return {
      ...selectors,
      selectBookmarks: (ids: string[]) => createSelector(selectEntities, bookmarks => ids.map(id => bookmarks[id])),
      selectBookmarksBySearchQuery: (query: string) =>
        createSelector(selectors.selectAll, bookmarks => {
          const normalizedQuery = query.trim().toLowerCase();

          if (!normalizedQuery) {
            return [];
          }

          return bookmarks.filter(
            bookmark =>
              bookmark.title.toLowerCase().includes(normalizedQuery) ||
              bookmark.url.toLowerCase().includes(normalizedQuery),
          );
        }),
    };
  },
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
  selectBookmarksBySearchQuery: bookmarksFeature.selectBookmarksBySearchQuery,
};
