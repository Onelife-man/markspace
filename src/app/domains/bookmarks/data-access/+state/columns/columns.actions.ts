import type { Column } from "@app/types/columns";
import type { SortableColumnChild } from "@app/types/sortable";
import { createActionGroup, props } from "@ngrx/store";

export interface ReassignedGroup {
  id: string;
  columnId: string;
  index: number;
}

export const ColumnsActions = createActionGroup({
  source: "Columns/API",
  events: {
    "Load Columns Success": props<{ columns: Column[] }>(),

    "Add Column": props<{ pageId: string }>(),
    "Add Column Success": props<{ column: Column }>(),
    "Add Column Failure": props<{ error: string }>(),

    "Add Columns": props<{ pageId: string; count: number }>(),
    "Add Columns Success": props<{ columns: Column[] }>(),
    "Add Columns Failure": props<{ error: string }>(),

    "Move Column": props<{ columnId: string; pageId: string; fromIndex: number; toIndex: number }>(),
    "Move Column Success": props<{ columnId: string; pageId: string; pageColumns: SortableColumnChild[] }>(),
    "Move Column Failure": props<{ error: string }>(),

    "Remove Column": props<{ columnId: string; pageId: string }>(),
    "Remove Column Success": props<{
      columnId: string;
      pageId: string;
      pageColumns: SortableColumnChild[];
      nestedGroupIds: string[];
      nestedBookmarkIds: string[];
    }>(),
    "Remove Column Failure": props<{ error: string }>(),

    "Remove Latest Columns": props<{
      pageId: string;
      count: number;
    }>(),
    "Remove Latest Columns Success": props<{
      pageId: string;
      columnsIds: string[];
      deletedColumnsIds: string[];
      reassignedGroups: Map<string, ReassignedGroup[]>;
    }>(),
    "Remove Latest Columns Failure": props<{ error: string }>(),
  },
});
