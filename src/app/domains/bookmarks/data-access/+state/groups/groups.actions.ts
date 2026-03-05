import type { Group } from "@app/types/groups";
import { type Update } from "@ngrx/entity";
import { createActionGroup, props } from "@ngrx/store";

export const GroupsActions = createActionGroup({
  source: "Groups/API",
  events: {
    "Load Groups Success": props<{ groups: Group[] }>(),

    "Add Group": props<{ title: string; parentId: string }>(),
    "Add Group Success": props<{ group: Group }>(),
    "Add Group Failure": props<{ error: string }>(),

    "Update Group": props<{ groupId: string; update: Partial<Group> }>(),
    "Update Group Success": props<{ group: Update<Group> }>(),
    "Update Group Failure": props<{ error: string }>(),

    "Delete Group": props<{ id: string }>(),
    "Delete Group Success": props<{ id: string }>(),
    "Delete Group Failure": props<{ error: string }>(),
  },
});
