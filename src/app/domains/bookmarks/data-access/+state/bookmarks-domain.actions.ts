import { createActionGroup, emptyProps, props } from "@ngrx/store";

export const BookmarksDomainActions = createActionGroup({
  source: "BookmarksDomain/API",
  events: {
    "Init Whole Store": emptyProps(),
    "Init Whole Store Success": emptyProps(),
    "Init Whole Store Failure": props<{ error: string }>(),
  },
});
