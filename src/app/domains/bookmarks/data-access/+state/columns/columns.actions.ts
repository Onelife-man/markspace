import type { Column } from "@app/types/columns.types";
import type { ID } from "@app/types/common.types";
import type { Group } from "@app/types/groups.types";
import type { Page } from "@app/types/pages.types";
import type { Update } from "@ngrx/entity";
import { createActionGroup, props } from "@ngrx/store";

export const ColumnsActions = createActionGroup({
  source: "Columns/API",
  events: {
    "Load Columns Success": props<{ columns: Column[] }>(),

    "Add Column": props<{ pageId: ID }>(),
    "Add Column Success": props<{ column: Column }>(),
    "Add Column Failure": props<{ error: string }>(),

    "Add Columns": props<{ pageId: ID; count: number }>(),
    "Add Columns Success": props<{ columns: Column[] }>(),
    "Add Columns Failure": props<{ error: string }>(),

    "Move Column": props<{ columnId: ID; pageId: ID; fromIndex: number; toIndex: number }>(),
    "Move Column Success": props<{ updatedPage: Update<Page>; updatedColumns: Update<Column>[] }>(),
    "Move Column Failure": props<{ error: string }>(),

    "Remove Column": props<{ columnId: ID; pageId: ID }>(),
    "Remove Column Success": props<{
      removedColumnId: ID;
      removedGroupIds: ID[];
      removedBookmarkIds: ID[];
      updatedPage: Update<Page>;
      updatedColumns: Update<Column>[];
    }>(),
    "Remove Column Failure": props<{ error: string }>(),

    "Remove Latest Columns": props<{ pageId: ID; count: number }>(),
    "Remove Latest Columns Success": props<{
      removedColumnIds: ID[];
      updatedPage: Update<Page>;
      updatedColumns: Update<Column>[];
      updatedGroups: Update<Group>[];
    }>(),
    "Remove Latest Columns Failure": props<{ error: string }>(),
  },
});
