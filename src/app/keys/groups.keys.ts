import type { Group, GroupSettings } from "@app/types/groups.types";
import { keysOf } from "@app/utils/object.utils";

export const fullGroupSettingsKeys = keysOf<GroupSettings>({
  collapse: true,
  bookmarksIconSize: true,
  bookmarksType: true,
  bookmarksDisplayMode: true,
  isVisibleFolderIcon: true,
  isVisibleTotalBookmarks: true,
  isVisibleTotalBookmarksOnlyIfCollapse: true,
  color: true,
});

export const groupKeys = keysOf<Group>({
  id: true,
  index: true,
  parentId: true,
  title: true,
  childIds: true,
  collapse: true,
  bookmarksIconSize: true,
  bookmarksType: true,
  bookmarksDisplayMode: true,
  isVisibleFolderIcon: true,
  isVisibleTotalBookmarks: true,
  isVisibleTotalBookmarksOnlyIfCollapse: true,
  color: true,
});
