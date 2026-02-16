import type { Page } from "@app/types/pages";
import { createActionGroup, props } from "@ngrx/store";

export const PagesActions = createActionGroup({
  source: "Pages/API",
  events: {
    "Load Pages Success": props<{ pages: Page[] }>(),
  },
});
