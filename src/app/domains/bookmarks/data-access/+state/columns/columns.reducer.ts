import { GroupsActions } from "../groups/groups.actions";
import { PagesActions } from "../pages/pages.actions";
import { ColumnsActions } from "./columns.actions";
import type { Column } from "@app/types/columns";
import { type EntityState, type EntityAdapter, createEntityAdapter, type Update } from "@ngrx/entity";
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
    } else {
      return adapter.updateOne(
        {
          id: group.parentId,
          changes: { groupsIds: [...parentColumn.groupsIds, group.id] },
        },
        state,
      );
    }
  }),

  on(GroupsActions.moveGroupSuccess, (state, action) => {
    const movedGroupId = `${action.group.id}`;
    const newParentId = action.group.changes.parentId;
    const oldParentColum = state.entities[action.oldParentId];
    const newParentColumn = newParentId ? state.entities[newParentId] : null;
    const update: Update<Column>[] = [];
    if (oldParentColum) {
      update.push({
        id: oldParentColum.id,
        changes: { groupsIds: oldParentColum.groupsIds.filter(groupId => groupId !== movedGroupId) },
      });
    }
    if (newParentColumn) {
      update.push({
        id: newParentColumn.id,
        changes: { groupsIds: [...newParentColumn.groupsIds, movedGroupId] },
      });
    }
    if (update.length === 0) {
      return state;
    }
    return adapter.updateMany(update, state);
  }),

  on(ColumnsActions.loadColumnsSuccess, (state, action) =>
    adapter.setAll(action.columns, { ...state, loading: false, loaded: true, error: null }),
  ),

  on(ColumnsActions.moveColumn, state => ({ ...state, loading: true, error: null })),
  on(ColumnsActions.moveColumnSuccess, (state, action) => {
    const { parentId, fromIndex, toIndex } = action;
    if (toIndex === undefined || fromIndex === undefined || toIndex === undefined) return state;
    const pageColumns = Object.values(state.entities)
      .filter((c): c is Column => !!c && c.parentId === parentId)
      .sort((a, b) => (a?.index ?? 0) - (b?.index ?? 0));
    const reordered = [...pageColumns];
    const [moved] = reordered.splice(fromIndex, 1);
    reordered.splice(toIndex, 0, moved);
    const updates: Update<Column>[] = reordered.map((col, index) => ({ id: col.id, changes: { index } }));
    return adapter.updateMany(updates, { ...state, loading: false });
  }),
  on(ColumnsActions.moveColumnFailure, (state, { error }) => ({ ...state, loading: false, error })),

  on(PagesActions.addPageSuccess, (state, { columns }) => adapter.addMany(columns, state)),

  on(PagesActions.duplicatePageSuccess, (state, { columns }) => adapter.addMany(columns, state)),

  on(PagesActions.deletePageSuccess, (state, { nestedColumnIds }) => adapter.removeMany(nestedColumnIds, state)),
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
