import type { BookmarkDialogService } from "../bookmark-dialog.service";
import type { ConfirmationService } from "../confirmation.service";
import type { BookmarksFacadeService } from "@app/domains/bookmarks";
import type { BookmarkPayload, ContextMenuSection } from "@app/types/context-menu";
import { copyBookmarkToClipboard } from "@app/utils";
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
          window.open(payload.url, "_blank", "noopener,noreferrer");
        },
      },
    ],
    [
      {
        key: "CONTEXT_MENU.BOOKMARK.CUT",
        icon: LucideScissors,
        action: (payload: BookmarkPayload) => {
          copyBookmarkToClipboard({ bookmarkId: payload.id, action: "cut" });
        },
      },
      {
        key: "CONTEXT_MENU.BOOKMARK.COPY",
        icon: LucideCopy,
        action: (payload: BookmarkPayload) => {
          copyBookmarkToClipboard({ bookmarkId: payload.id, action: "copy" });
        },
      },
      {
        key: "CONTEXT_MENU.BOOKMARK.COPY_URL",
        icon: LucideCopy,
        action: (payload: BookmarkPayload) => {
          navigator.clipboard.writeText(payload.url);
        },
      },
      {
        key: "CONTEXT_MENU.BOOKMARK.EDIT",
        icon: LucidePen,
        action: (payload: BookmarkPayload) => {
          const { id, title, url } = payload;
          deps.dialogService.openEditBookmarkDialog({ id, title, url, parentId: payload.parentId });
        },
      },
    ],
    [
      {
        key: "CONTEXT_MENU.BOOKMARK.DELETE",
        icon: LucideTrash2,
        action: (payload: BookmarkPayload) => {
          deps.confirmationService
            .confirm({
              type: "danger",
              message: deps.translateService.instant("CONFIRMATION.BOOKMARK.DELETE", {
                title: payload.title,
              }),
              confirmText: deps.translateService.instant("COMMON.BUTTON.DELETE"),
              cancelText: deps.translateService.instant("COMMON.BUTTON.CANCEL"),
            })
            .subscribe({
              next: isDeleted => {
                if (isDeleted) {
                  deps.facade.removeBookmark({ bookmarkId: payload.id, groupId: payload.parentId });
                }
              },
            });
        },
      },
    ],
  ];
}
