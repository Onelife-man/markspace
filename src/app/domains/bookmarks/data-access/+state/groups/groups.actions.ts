import type { Bookmark } from "@app/types/bookmarks";
import type { Group } from "@app/types/groups";
import type { SortableGroupChild } from "@app/types/sortable";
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

    "Copy Group": props<{ groupId: string; newParentId: string; index?: number }>(),
    "Copy Group Success": props<{ group: Group; nestedGroups: Group[]; bookmarks: Bookmark[] }>(),
    "Copy Group Failure": props<{ error: string }>(),

    "Move Group": props<{
      groupId: string;
      oldParentId: string;
      newParentId: string;
      fromIndex: number;
      toIndex: number;
    }>(),
    "Move Group Success": props<{
      groupId: string;
      oldParentId: string;
      newParentId: string;
      // fromIndex: number;
      // toIndex: number;
      oldParentChildren: SortableGroupChild[];
      newParentChildren: SortableGroupChild[];
    }>(),
    "Move Group Failure": props<{ error: string }>(),

    "Remove Group": props<{ id: string; parentId: string }>(),
    "Remove Group Success": props<{
      id: string;
      parentId: string;
      nestedGroupIds: string[];
      nestedBookmarkIds: string[];
    }>(),
    "Remove Group Failure": props<{ error: string }>(),
  },
});
