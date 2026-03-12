import type { GroupPayload, ContextMenuSection } from "@app/types/context-menu";
import {
  LucideExternalLink,
  LucideFolderCog,
  LucideFolderPlus,
  LucideFolders,
  LucidePlus,
  LucideScissors,
  LucideTrash2,
} from "lucide-angular";

export function groupContextMenuSections(): ContextMenuSection<"group">[] {
  return [
    [
      {
        key: "CM.OPEN_ALL_BOOKMARKS",
        icon: LucideExternalLink,
        action: (payload: GroupPayload) => console.log("open all bookmarks"),
      },
    ],
    [
      { key: "CM.ADD_BOOKMARK", icon: LucidePlus, action: (payload: GroupPayload) => console.log("add bookmark") },
      { key: "CM.ADD_GROUP", icon: LucideFolderPlus, action: (payload: GroupPayload) => console.log("add group") },
    ],
    [
      { key: "CM.CUT_GROUP", icon: LucideScissors, action: (payload: GroupPayload) => console.log("cut group") },
      { key: "CM.COPY_GROUP", icon: LucideFolders, action: (payload: GroupPayload) => console.log("copy group") },
      // { key: "CM.PASTE_COPIED_BOOKMARK", icon: undefined, action: (payload: GroupPayload) => console.log("paste copied bookmark") },
      // { key: "CM.PASTE_COPIED_GROUP", icon: undefined, action: (payload: GroupPayload) => console.log("paste copied group") },
      { key: "CM.EDIT_GROUP", icon: LucideFolderCog, action: (payload: GroupPayload) => console.log("edit group") },
    ],
    [{ key: "CM.DELETE_GROUP", icon: LucideTrash2, action: (payload: GroupPayload) => console.log("delete group") }],
  ];
}
