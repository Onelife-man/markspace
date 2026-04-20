import type { Column } from "@app/types/columns";
import type { PageTreeChild } from "@app/types/sortable";
import { createActionGroup, props } from "@ngrx/store";

export interface ColumnChild {
  id: string;
  parentId: string;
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

    "Move Column": props<{ columnId: string; parentId: string; fromIndex: number; toIndex: number }>(),
    "Move Column Success": props<{ columnId: string; parentId: string; parentChildren: PageTreeChild[] }>(),
    "Move Column Failure": props<{ error: string }>(),

    "Remove Column": props<{ columnId: string; pageId: string }>(),
    "Remove Column Success": props<{
      columnId: string;
      pageId: string;
      parentChildren: PageTreeChild[];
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
      columns: Map<string, ColumnChild[]>;
    }>(),
    "Remove Latest Columns Failure": props<{ error: string }>(),
  },
});
