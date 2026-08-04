import type { GroupSettings } from "@app/types/groups.types";
import { keysOf } from "@app/utils";

export const fullGroupSettingsKeys = keysOf<GroupSettings>({
  collapse: true,
  bookmarksIconSize: true,
  bookmarksType: true,
  bookmarksDisplayMode: true,
  isVisibleFolderIcon: true,
  isVisibleTotalBookmarks: true,
  isVisibleTotalBookmarksOnlyIfCollapse: true,
});
