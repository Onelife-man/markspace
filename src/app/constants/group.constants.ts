import type { GroupSettings } from "@app/types/groups";

export const DEFAULT_GROUP_SETTINGS: GroupSettings = {
  collapse: false,
  bookmarksIconSize: 16,
  bookmarksType: "list",
  bookmarksDisplayMode: "icon-and-title",
  isVisibleFolderIcon: true,
  isVisibleTotalBookmarks: true,
  isVisibleTotalBookmarksOnlyIfCollapse: true,
};
