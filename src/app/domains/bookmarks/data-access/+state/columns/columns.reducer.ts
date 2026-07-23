import { GroupsActions } from "../groups/groups.actions";
import { PagesActions } from "../pages/pages.actions";
import { ColumnsActions } from "./columns.actions";
import type { Column } from "@app/types/columns.types";
import { type EntityState, type EntityAdapter, createEntityAdapter } from "@ngrx/entity";
import { createFeature, createReducer, on } from "@ngrx/store";

export const columnsFeatureKey = "columns";

export interface State extends EntityState<Column> {
  loading: boolean;
  loaded: boolean;
  error: string | null;
}

export const adapter: EntityAdapter<Column> = createEntityAdapter<Column>();

export const initialState: State = adapter.getInitialState({
  loading: false,
  loaded: false,
  error: null,
});

export const reducer = createReducer(
  initialState,

  on(GroupsActions.addGroupSuccess, (state, { group }) => {
    const parentColumn = state.entities[group.parentId];
    if (!parentColumn) {
      return state;
    }
    return adapter.updateOne(
      {
        id: group.parentId,
        changes: { groupsIds: [...parentColumn.groupsIds, group.id] },
      },
      state,
    );
  }),

  on(GroupsActions.copyGroupSuccess, (state, action) => {
    const { group } = action;
    const parentColumn = state.entities[group.parentId];
    if (!parentColumn) {
      return state;
    }
    return adapter.updateOne(
      {
        id: group.parentId,
        changes: { groupsIds: [...parentColumn.groupsIds, group.id] },
      },
      state,
    );
  }),

  on(GroupsActions.moveGroupSuccess, (state, action) => adapter.updateMany(action.updatedColumns, state)),

  on(GroupsActions.removeGroupSuccess, (state, action) => {
    const { updatedColumn } = action;
    if (!updatedColumn) {
      return state;
    }
    return adapter.updateOne(updatedColumn, state);
  }),

  on(ColumnsActions.loadColumnsSuccess, (state, action) =>
    adapter.setAll(action.columns, { ...state, loading: false, loaded: true, error: null }),
  ),

  on(
    ColumnsActions.addColumn,
    ColumnsActions.addColumns,
    ColumnsActions.moveColumn,
    ColumnsActions.removeColumn,
    ColumnsActions.removeLatestColumns,
    state => ({ ...state, loading: true, error: null }),
  ),

  on(ColumnsActions.addColumnSuccess, (state, action) => adapter.addOne(action.column, { ...state, loading: false })),

  on(ColumnsActions.addColumnsSuccess, (state, action) =>
    adapter.addMany(action.columns, { ...state, loading: false }),
  ),

  on(ColumnsActions.moveColumnSuccess, (state, action) =>
    adapter.updateMany(action.updatedColumns, { ...state, loading: false }),
  ),

  on(ColumnsActions.removeColumnSuccess, (state, action) => {
    const { removedColumnId, updatedColumns } = action;
    const stateAfterRemove = adapter.removeOne(removedColumnId, { ...state, loading: false });
    if (updatedColumns.length === 0) {
      return stateAfterRemove;
    }
    return adapter.updateMany(updatedColumns, stateAfterRemove);
  }),

  on(ColumnsActions.removeLatestColumnsSuccess, (state, action) => {
    const { removedColumnIds, updatedColumns } = action;
    const stateAfterRemove = adapter.removeMany(removedColumnIds, { ...state, loading: false });
    return adapter.updateMany(updatedColumns, stateAfterRemove);
  }),

  on(
    ColumnsActions.addColumnFailure,
    ColumnsActions.addColumnsFailure,
    ColumnsActions.moveColumnFailure,
    ColumnsActions.removeColumnFailure,
    ColumnsActions.removeLatestColumnsFailure,
    (state, { error }) => ({ ...state, loading: false, error }),
  ),

  on(PagesActions.addPageSuccess, (state, { columns }) => adapter.addMany(columns, state)),

  on(PagesActions.duplicatePageSuccess, (state, { columns }) => adapter.addMany(columns, state)),

  on(PagesActions.removePageSuccess, (state, { nestedColumnIds }) => adapter.removeMany(nestedColumnIds, state)),
);

export const columnsFeature = createFeature({
  name: columnsFeatureKey,
  reducer,
  extraSelectors: ({ selectColumnsState }) => ({
    ...adapter.getSelectors(selectColumnsState),
  }),
});

export const fromColumns = {
  selectIds: columnsFeature.selectIds,
  selectEntities: columnsFeature.selectEntities,
  selectAll: columnsFeature.selectAll,
  selectTotal: columnsFeature.selectTotal,
  selectLoading: columnsFeature.selectLoading,
  selectLoaded: columnsFeature.selectLoaded,
  selectError: columnsFeature.selectError,
};
