import type { BookmarkDialogService } from "../bookmark-dialog.service";
import type { ConfirmationService } from "../confirmation.service";
import type { BookmarksFacadeService } from "@app/domains/bookmarks/data-access/bookmarks-facade.service";
import type { BookmarkPayload, ContextMenuSection } from "@app/types/context-menu.types";
import { copyBookmarkToClipboard } from "@app/utils/clipboard.utils";
import { LucideCopy, LucideExternalLink, LucidePen, LucideScissors, LucideTrash2 } from "@lucide/angular";
import type { TranslateService } from "@ngx-translate/core";

interface Dependencies {
  facade: BookmarksFacadeService;
  confirmationService: ConfirmationService;
  translateService: TranslateService;
  dialogService: BookmarkDialogService;
}

export async function bookmarkContextMenuSections(deps: Dependencies): Promise<ContextMenuSection<"bookmark">[]> {
  return [
    [
      {
        key: "CONTEXT_MENU.BOOKMARK.OPEN_IN_NEW_TAB",
        icon: LucideExternalLink,
        action: (payload: BookmarkPayload) => {
          const { bookmark } = payload;
          window.open(bookmark.url, "_blank", "noopener,noreferrer");
        },
      },
    ],
    [
      {
        key: "CONTEXT_MENU.BOOKMARK.CUT",
        icon: LucideScissors,
        action: (payload: BookmarkPayload) => {
          const { bookmark, parentType } = payload;
          copyBookmarkToClipboard({ bookmarkId: bookmark.id, action: "cut", oldParentType: parentType });
        },
      },
      {
        key: "CONTEXT_MENU.BOOKMARK.COPY",
        icon: LucideCopy,
        action: (payload: BookmarkPayload) => {
          const { bookmark, parentType } = payload;
          copyBookmarkToClipboard({ bookmarkId: bookmark.id, action: "copy", oldParentType: parentType });
        },
      },
      {
        key: "CONTEXT_MENU.BOOKMARK.COPY_URL",
        icon: LucideCopy,
        action: (payload: BookmarkPayload) => {
          const { bookmark } = payload;
          navigator.clipboard.writeText(bookmark.url);
        },
      },
      {
        key: "CONTEXT_MENU.BOOKMARK.EDIT",
        icon: LucidePen,
        action: (payload: BookmarkPayload) => {
          const { bookmark } = payload;
          deps.dialogService.openEditBookmarkDialog(bookmark);
        },
      },
    ],
    [
      {
        key: "CONTEXT_MENU.BOOKMARK.DELETE",
        icon: LucideTrash2,
        action: (payload: BookmarkPayload) => {
          const { bookmark } = payload;
          deps.confirmationService
            .confirm({
              type: "danger",
              message: deps.translateService.instant("CONFIRMATION.BOOKMARK.DELETE", {
                title: bookmark.title,
              }),
              confirmText: deps.translateService.instant("COMMON.BUTTON.DELETE"),
              cancelText: deps.translateService.instant("COMMON.BUTTON.CANCEL"),
            })
            .subscribe({
              next: isDeleted => {
                if (isDeleted) {
                  deps.facade.removeBookmark({ bookmarkId: bookmark.id, groupId: bookmark.parentId });
                }
              },
            });
        },
      },
    ],
  ];
}
