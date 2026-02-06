import { Column } from "@app/types/index";
import { createActionGroup, props } from "@ngrx/store";

export const ColumnsActions = createActionGroup({
  source: "Columns/API",
  events: {
    "Load Columns Success": props<{ columns: Column[] }>(),
  },
});
