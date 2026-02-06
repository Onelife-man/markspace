import { Group } from "@app/types/index";
import { Update } from "@ngrx/entity";
import { createActionGroup, props } from "@ngrx/store";

export const GroupsActions = createActionGroup({
  source: "Groups/API",
  events: {
    "Load Groups Success": props<{ groups: Group[] }>(),

    "Update Group": props<{ groupId: string; update: Partial<Group> }>(),
    "Update Group Success": props<{ group: Update<Group> }>(),
    "Update Group Failure": props<{ error: string }>(),
  },
});
