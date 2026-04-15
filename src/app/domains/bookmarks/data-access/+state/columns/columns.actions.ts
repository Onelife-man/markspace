import type { Column } from "@app/types/columns";
import type { PageTreeChild } from "@app/types/sortable";
import { createActionGroup, props } from "@ngrx/store";

export const ColumnsActions = createActionGroup({
  source: "Columns/API",
  events: {
    "Load Columns Success": props<{ columns: Column[] }>(),

    "Move Column": props<{ columnId: string; parentId: string; fromIndex: number; toIndex: number }>(),
    "Move Column Success": props<{ columnId: string; parentId: string; parentChildren: PageTreeChild[] }>(),
    "Move Column Failure": props<{ error: string }>(),
  },
});
