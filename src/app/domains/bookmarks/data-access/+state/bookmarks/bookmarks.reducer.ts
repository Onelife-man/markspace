import { BookmarksActions } from "./bookmarks.actions";
import { Bookmark } from "@app/types/index";
import { EntityState, EntityAdapter, createEntityAdapter } from "@ngrx/entity";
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

  on(BookmarksActions.deleteBookmark, state => ({ ...state, loading: true, error: null })),
  on(BookmarksActions.deleteBookmarkSuccess, (state, action) =>
    adapter.removeOne(action.id, { ...state, loading: false }),
  ),
  on(BookmarksActions.deleteBookmarkFailure, (state, { error }) => ({ ...state, loading: false, error })),

  on(BookmarksActions.clearBookmarks, state => adapter.removeAll({ ...state, loaded: false })),
);

export const bookmarksFeature = createFeature({
  name: bookmarksFeatureKey,
  reducer,
  extraSelectors: selectors => ({
    ...adapter.getSelectors(selectors.selectBookmarksState),
    loading: selectors.selectLoading,
    loaded: selectors.selectLoaded,
    error: selectors.selectError,
    selectBookmarks: (ids: string[]) =>
      createSelector(selectors.selectEntities, entities => ids.map(id => entities[id])),
    selectBookmarkById: (id: string) => createSelector(selectors.selectEntities, entities => entities[id]),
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
  selectBookmarkById: bookmarksFeature.selectBookmarkById,
};
