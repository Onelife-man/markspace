import { ColumnsActions } from "../columns/columns.actions";
import { GroupsActions } from "../groups/groups.actions";
import { PagesActions } from "../pages/pages.actions";
import { BookmarksActions } from "./bookmarks.actions";
import type { Bookmark } from "@app/types/bookmarks.types";
import { type EntityState, type EntityAdapter, createEntityAdapter } from "@ngrx/entity";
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

  on(
    BookmarksActions.addBookmark,
    BookmarksActions.addBookmarks,
    BookmarksActions.copyBookmark,
    BookmarksActions.updateBookmark,
    BookmarksActions.moveBookmark,
    BookmarksActions.removeBookmark,
    state => ({ ...state, loading: true, error: null }),
  ),

  on(
    BookmarksActions.addBookmarkFailure,
    BookmarksActions.addBookmarksFailure,
    BookmarksActions.copyBookmarkFailure,
    BookmarksActions.updateBookmarkFailure,
    BookmarksActions.moveBookmarkFailure,
    BookmarksActions.removeBookmarkFailure,
    (state, { error }) => ({ ...state, loading: false, error }),
  ),

  on(BookmarksActions.addBookmarkSettingsFailure, BookmarksActions.copyBookmarkSettingsFailure, (state, { error }) => ({
    ...state,
    error,
  })),

  on(BookmarksActions.bookmarksSyncFailure, (state, { error }) => ({ ...state, loading: false, error })),

  on(BookmarksActions.addBookmarkSuccess, BookmarksActions.copyBookmarkSuccess, (state, action) =>
    adapter.addOne(action.bookmark, { ...state, loading: false }),
  ),

  on(BookmarksActions.addBookmarksSuccess, (state, action) =>
    adapter.addMany(action.bookmarks, { ...state, loading: false }),
  ),

  on(BookmarksActions.updateBookmarkSuccess, (state, action) =>
    adapter.updateOne(action.bookmark, { ...state, loading: false }),
  ),

  on(BookmarksActions.moveBookmarkSuccess, (state, action) =>
    adapter.updateMany(action.updatedBookmarks, { ...state, loading: false }),
  ),

  on(BookmarksActions.removeBookmarkSuccess, (state, action) => {
    const { removedBookmarkId, bookmarkSiblings } = action;
    const stateAfterRemove = adapter.removeOne(removedBookmarkId, { ...state, loading: false });
    return adapter.updateMany(bookmarkSiblings, stateAfterRemove);
  }),

  on(GroupsActions.copyGroupSuccess, (state, { bookmarks }) => adapter.addMany(bookmarks, state)),

  on(GroupsActions.moveGroupSuccess, (state, action) => adapter.updateMany(action.updatedBookmarks, state)),

  on(GroupsActions.removeGroupSuccess, (state, action) => {
    const { removedBookmarkIds, updatedBookmarks } = action;
    const stateAfterRemove = adapter.removeMany(removedBookmarkIds, state);
    if (updatedBookmarks.length === 0) {
      return stateAfterRemove;
    }
    return adapter.updateMany(updatedBookmarks, stateAfterRemove);
  }),

  on(ColumnsActions.removeColumnSuccess, (state, action) => adapter.removeMany(action.removedBookmarkIds, state)),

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
              (bookmark.title.toLowerCase().includes(normalizedQuery) ||
                bookmark.url.toLowerCase().includes(normalizedQuery)) &&
              !bookmark.isRss,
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
