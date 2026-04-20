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
    const { oldParentId, newParentId, oldParentChildren, newParentChildren } = action;
    const oldParentColumn = state.entities[oldParentId];
    const newParentColumn = state.entities[newParentId];

    if (!oldParentColumn && !newParentColumn) {
      return state;
    }

    const updates: Update<Column>[] = [];

    if (oldParentColumn) {
      const groupsIds = oldParentChildren.filter(c => c.type === "group").map(c => c.id);
      updates.push({ id: oldParentId, changes: { groupsIds } });
    }

    if (newParentColumn && newParentId !== oldParentId) {
      const groupsIds = newParentChildren.filter(c => c.type === "group").map(c => c.id);
      updates.push({ id: newParentId, changes: { groupsIds } });
    }

    return adapter.updateMany(updates, state);
  }),

  on(GroupsActions.deleteGroupSuccess, (state, action) => {
    const { id: groupId, parentId } = action;
    const parentColumn = state.entities[parentId];
    if (!parentColumn) {
      return state;
    }
    return adapter.updateOne(
      {
        id: parentId,
        changes: { groupsIds: parentColumn.groupsIds.filter(id => id !== groupId) },
      },
      state,
    );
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

  on(ColumnsActions.moveColumnSuccess, (state, action) => {
    const { parentChildren } = action;
    const update: Update<Column>[] = [];

    for (const child of parentChildren) {
      if (state.entities[child.id]) {
        update.push({ id: child.id, changes: { index: child.index } });
      }
    }

    return adapter.updateMany(update, { ...state, loading: false });
  }),

  on(ColumnsActions.removeColumnSuccess, (state, action) => {
    const { columnId, parentChildren } = action;
    const stateAfterRemove = adapter.removeOne(columnId, { ...state, loading: false });
    const update: Update<Column>[] = [];

    for (const column of parentChildren) {
      if (state.entities[column.id]) {
        update.push({ id: column.id, changes: { index: column.index } });
      }
    }

    return adapter.updateMany(update, stateAfterRemove);
  }),

  on(ColumnsActions.removeLatestColumnsSuccess, (state, action) => {
    const { columns, deletedColumnsIds } = action;
    const stateAfterRemove = adapter.removeMany(deletedColumnsIds, { ...state, loading: false });
    const update: Update<Column>[] = [];

    for (const [columnId, groups] of columns) {
      update.push({ id: columnId, changes: { groupsIds: groups.map(g => g.id) } });
    }

    return adapter.updateMany(update, stateAfterRemove);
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
