import type { BookmarkPayload, ContextMenuSection } from "@app/types/context-menu";
import { LucideCopy, LucideExternalLink, LucidePen, LucideScissors, LucideTrash2 } from "lucide-angular";

export function bookmarkContextMenuSections(): ContextMenuSection<"bookmark">[] {
  return [
    [
      {
        key: "CM.OPEN_IN_NEW_TAB",
        icon: LucideExternalLink,
        action: (payload: BookmarkPayload) => console.log("open in new tab"),
      },
    ],
    [
      {
        key: "CM.CUT_BOOKMARK",
        icon: LucideScissors,
        action: (payload: BookmarkPayload) => console.log("cut bookmark"),
      },
      {
        key: "CM.COPY_BOOKMARK",
        icon: LucideCopy,
        action: (payload: BookmarkPayload) => console.log("copy bookmark"),
      },
      {
        key: "CM.COPY_URL",
        icon: LucideCopy,
        action: (payload: BookmarkPayload) => console.log("copy url"),
      },
      {
        key: "CM.EDIT_BOOKMARK",
        icon: LucidePen,
        action: (payload: BookmarkPayload) => console.log("edit bookmark"),
      },
    ],
    [
      {
        key: "CM.DELETE_BOOKMARK",
        icon: LucideTrash2,
        action: (payload: BookmarkPayload) => console.log("delete bookmark"),
      },
    ],
  ];
}
