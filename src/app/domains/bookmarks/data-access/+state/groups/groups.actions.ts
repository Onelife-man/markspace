import type { Bookmark } from "@app/types/bookmarks.types";
import type { Column } from "@app/types/columns.types";
import type { EntityType } from "@app/types/common.types";
import type { Group } from "@app/types/groups.types";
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

    "Copy Group": props<{ groupId: string; newParentId: string }>(),
    "Copy Group Success": props<{ group: Group; nestedGroups: Group[]; bookmarks: Bookmark[] }>(),
    "Copy Group Failure": props<{ error: string }>(),

    "Move Group": props<{
      groupId: string;
      oldParentId: string;
      newParentId: string;
      fromIndex: number;
      toIndex: number;
      oldParentType: EntityType;
      newParentType: EntityType;
    }>(),
    "Move Group Success": props<{
      updatedColumns: Update<Column>[];
      updatedGroups: Update<Group>[];
      updatedBookmarks: Update<Bookmark>[];
    }>(),
    "Move Group Failure": props<{ error: string }>(),

    "Remove Group": props<{ groupId: string; parentId: string; parentType: EntityType }>(),
    "Remove Group Success": props<{
      removedGroupIds: string[];
      removedBookmarkIds: string[];
      updatedColumn?: Update<Column>;
      updatedGroups: Update<Group>[];
      updatedBookmarks: Update<Bookmark>[];
    }>(),
    "Remove Group Failure": props<{ error: string }>(),

    "Group Sync Failure": props<{ error: string }>(),
  },
});
