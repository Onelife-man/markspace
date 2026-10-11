import type { EntityType, ID } from "./common.types";

export interface AddBookmarkDialogData {
  groupId: string;
}

export interface AddBookmarksBulkDialogData {
  groupId: string;
}

export interface AddGroupDialogData {
  parentId: string;
}

export interface LocationPickerDialogData {
  allowedTargetTypes: EntityType[];
  selectedEntitiesIdsMap: ReadonlySet<ID>;
}

export interface LocationPickerDialogResult {
  id: ID;
  type: EntityType;
}
