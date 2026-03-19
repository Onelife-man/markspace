import type { BookmarkDialogService } from "../bookmark-dialog.service";
import type { ConfirmationService } from "../confirmation.service";
import type { BookmarksFacade } from "@app/domains/bookmarks";
import type { ContextMenuSection, GroupPayload } from "@app/types/context-menu";
import { clearClipboard, copyGroupToClipboard, getClipboard } from "@app/utils";
import type { TranslateService } from "@ngx-translate/core";
import {
  LucideClipboardPaste,
  LucideExternalLink,
  LucideFolderCog,
  LucideFolderPlus,
  LucideFolders,
  LucidePlus,
  LucideScissors,
  LucideTrash2,
} from "lucide-angular";
import { firstValueFrom } from "rxjs";

interface Dependencies {
  facade: BookmarksFacade;
  confirmationService: ConfirmationService;
  translateService: TranslateService;
  dialogService: BookmarkDialogService;
}

export async function groupContextMenuSections(deps: Dependencies): Promise<ContextMenuSection<"group">[]> {
  const clipboard = await getClipboard();
  const hasGroup = clipboard?.type === "group";
  const hasBookmark = clipboard?.type === "bookmark";

  return [
    [
      {
        key: "CM.OPEN_ALL_BOOKMARKS",
        icon: LucideExternalLink,
        action: async (payload: GroupPayload) => {
          const bookmarkIds = payload.childIds.filter(c => c.type === "bookmark").map(c => c.id);
          const bookmarks = await deps.facade.getBookmarksByGroupId({ bookmarkIds });
          bookmarks.forEach(b => window.open(b?.url, "_blank", "noopener,noreferrer"));
        },
      },
    ],
    [
      {
        key: "CM.ADD_BOOKMARK",
        icon: LucidePlus,
        action: (payload: GroupPayload) => deps.dialogService.openAddBookmarkDialog({ parentId: payload.id }),
      },
      {
        key: "CM.ADD_GROUP",
        icon: LucideFolderPlus,
        action: (payload: GroupPayload) => deps.dialogService.openAddGroupDialog({ parentId: payload.id }),
      },
    ],
    [
      {
        key: "CM.CUT_GROUP",
        icon: LucideScissors,
        action: (payload: GroupPayload) => copyGroupToClipboard({ groupId: payload.id, action: "cut" }),
      },
      {
        key: "CM.COPY_GROUP",
        icon: LucideFolders,
        action: (payload: GroupPayload) => copyGroupToClipboard({ groupId: payload.id, action: "copy" }),
      },
      ...(hasBookmark
        ? [
            {
              key: "CM.PASTE_COPIED_BOOKMARK",
              icon: LucideClipboardPaste,
              action: async (payload: GroupPayload) => {
                const isRemove = clipboard.action === "cut";
                const bookmark = await firstValueFrom(deps.facade.bookmarkById$(clipboard.id));
                if (!bookmark) {
                  return;
                }
                if (isRemove) {
                  deps.facade.moveBookmark({
                    bookmarkId: bookmark.id,
                    oldParentId: bookmark.parentId,
                    newParentId: payload.id,
                  });
                } else {
                  deps.facade.createBookmark({ title: bookmark.title, url: bookmark.url, parentId: payload.id });
                }
                clearClipboard();
              },
            },
          ]
        : []),

      ...(hasGroup
        ? [
            {
              key: "CM.PASTE_COPIED_GROUP",
              icon: LucideClipboardPaste,
              action: async (payload: GroupPayload) => {
                const isRemove = clipboard.action === "cut";
                const group = await firstValueFrom(deps.facade.groupById$(clipboard.id));
                if (!group) {
                  return;
                }
                if (isRemove) {
                  deps.facade.moveGroup({
                    groupId: group.id,
                    oldParentId: group.parentId,
                    newParentId: payload.id,
                  });
                } else {
                  deps.facade.copyGroup({ groupId: group.id, newParentId: payload.id });
                }
                clearClipboard();
              },
            },
          ]
        : []),
      {
        key: "CM.EDIT_GROUP",
        icon: LucideFolderCog,
        action: (payload: GroupPayload) => deps.dialogService.openEditGroupDialog(payload),
      },
    ],
    [
      {
        key: "CM.DELETE_GROUP",
        icon: LucideTrash2,
        action: (payload: GroupPayload) => {
          const message =
            payload.childIds.length > 0
              ? deps.translateService.instant("CONFIRMATION.MESSAGE.DELETE_GROUP_WITH_CHILDREN", {
                  count: payload.childIds.length,
                  title: payload.title,
                })
              : deps.translateService.instant("CONFIRMATION.MESSAGE.DELETE_GROUP", {
                  title: payload.title,
                });

          return deps.confirmationService
            .confirm({
              message,
              confirmText: deps.translateService.instant("BUTTON.DELETE"),
              cancelText: deps.translateService.instant("BUTTON.CANCEL"),
            })
            .subscribe({
              next: isDeleted => {
                if (isDeleted) {
                  deps.facade.deleteGroup({ id: payload.id });
                }
              },
            });
        },
      },
    ],
  ];
}
