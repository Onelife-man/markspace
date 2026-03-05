import type { Page } from "@app/types/pages";
import type { Update } from "@ngrx/entity";
import { createActionGroup, props } from "@ngrx/store";

export const PagesActions = createActionGroup({
  source: "Pages/API",
  events: {
    "Load Pages Success": props<{ pages: Page[] }>(),

    "Add Page": props<{ title: string }>(),
    "Add Page Success": props<{ page: Page }>(),
    "Add Page Failure": props<{ error: string }>(),

    "Update Page": props<{ pageId: string; update: Partial<Page> }>(),
    "Update Page Success": props<{ page: Update<Page> }>(),
    "Update Page Failure": props<{ error: string }>(),

    "Delete Page": props<{ id: string }>(),
    "Delete Page Success": props<{ id: string }>(),
    "Delete Page Failure": props<{ error: string }>(),
  },
});
