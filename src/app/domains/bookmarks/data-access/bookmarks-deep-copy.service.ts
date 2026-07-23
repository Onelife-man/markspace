import { BookmarksApiService } from "./bookmarks-api.service";
import { inject, Injectable } from "@angular/core";
import { DEFAULT_BOOKMARK_SETTINGS } from "@app/constants/bookmark.constants";
import { DEFAULT_GROUP_SETTINGS } from "@app/constants/group.constants";
import { BookmarksEventsService } from "@app/core/services/bookmarks-events.service";
import { StorageService } from "@app/core/services/storage.service";
import type { Bookmark } from "@app/types/bookmarks.types";
import type { Column } from "@app/types/columns.types";
import type { Group, GroupChild } from "@app/types/groups.types";
import type { Page } from "@app/types/pages.types";
import type { GlobalSettings, OverridesSettings } from "@app/types/settings.types";

interface CopyBookmarkPayload {
  id: string;
  title: string;
  url: string;
  parentId: string;
  globalSettings: GlobalSettings;
  overridesSettings: OverridesSettings;
}

interface CopyGroupPayload {
  sourceNode: browser.bookmarks.BookmarkTreeNode;
  newParentId: string;
  globalSettings: GlobalSettings;
  overridesSettings: OverridesSettings;
}

interface CopyColumnPayload {
  sourceNode: browser.bookmarks.BookmarkTreeNode;
  parentId: string;
  globalSettings: GlobalSettings;
  overridesSettings: OverridesSettings;
}

interface CopyPagePayload {
  sourceNode: browser.bookmarks.BookmarkTreeNode;
  globalSettings: GlobalSettings;
  overridesSettings: OverridesSettings;
}

interface CopyGroupResult {
  group: Group;
  nestedGroups: Group[];
  bookmarks: Bookmark[];
}

interface CopyColumnResult {
  column: Column;
  groups: Group[];
  bookmarks: Bookmark[];
}

interface CopyPageResult {
  page: Page;
  columns: Column[];
  groups: Group[];
  bookmarks: Bookmark[];
}

@Injectable({
  providedIn: "root",
})
export class BookmarksDeepCopyService {
  private readonly bookmarksApiService = inject(BookmarksApiService);
  private readonly storageService = inject(StorageService);
  private readonly bookmarksEventService = inject(BookmarksEventsService);

  public async copyBookmark(payload: CopyBookmarkPayload): Promise<Bookmark> {
    const { id, title, url, parentId, globalSettings, overridesSettings } = payload;
    let newBookmarkNode: browser.bookmarks.BookmarkTreeNode;

    try {
      this.bookmarksEventService.registerInternalCreate();
      newBookmarkNode = await this.bookmarksApiService.addBookmark({ title, url, groupId: parentId });
    } catch (error) {
      this.bookmarksEventService.cancelInternalCreate();
      throw error;
    }

    const overriddenSettings = overridesSettings.bookmarks[id];
    if (overriddenSettings) {
      await this.storageService.updateBookmarkOverride({
        bookmarkId: newBookmarkNode.id,
        settings: overriddenSettings,
      });
    }

    return {
      id: newBookmarkNode.id,
      parentId: newBookmarkNode.parentId!,
      index: newBookmarkNode.index!,
      title: newBookmarkNode.title!,
      url: newBookmarkNode.url!,
      ...DEFAULT_BOOKMARK_SETTINGS,
      ...globalSettings.bookmarks,
      ...overriddenSettings,
    };
  }

  public async copyGroup(payload: CopyGroupPayload): Promise<CopyGroupResult> {
    const { sourceNode, newParentId, globalSettings, overridesSettings } = payload;
    let newGroupNode: browser.bookmarks.BookmarkTreeNode;

    try {
      this.bookmarksEventService.registerInternalCreate();
      newGroupNode = await this.bookmarksApiService.addGroup({ title: sourceNode.title, parentId: newParentId });
    } catch (error) {
      this.bookmarksEventService.cancelInternalCreate();
      throw error;
    }

    const overriddenSettings = overridesSettings.groups[sourceNode.id];
    if (overriddenSettings) {
      await this.storageService.updateGroupOverride({ groupId: newGroupNode.id, settings: overriddenSettings });
    }

    const childIds: GroupChild[] = [];
    const nestedGroups: Group[] = [];
    const bookmarks: Bookmark[] = [];
    for (const child of sourceNode.children ?? []) {
      if (child.url) {
        const { id, title, url } = child;
        const newBookmark = await this.copyBookmark({
          id,
          title,
          url,
          parentId: newGroupNode.id,
          globalSettings,
          overridesSettings,
        });
        bookmarks.push(newBookmark);
        childIds.push({ id: newBookmark.id, type: "bookmark" });
      } else {
        const result = await this.copyGroup({
          sourceNode: child,
          newParentId: newGroupNode.id,
          globalSettings,
          overridesSettings,
        });
        nestedGroups.push(result.group, ...result.nestedGroups);
        bookmarks.push(...result.bookmarks);
        childIds.push({ id: result.group.id, type: "group" });
      }
    }

    const group: Group = {
      id: newGroupNode.id,
      parentId: newGroupNode.parentId!,
      index: newGroupNode.index!,
      title: newGroupNode.title!,
      childIds,
      ...DEFAULT_GROUP_SETTINGS,
      ...globalSettings.groups,
      ...overriddenSettings,
    };
    return { group, nestedGroups, bookmarks };
  }

  async copyColumn(payload: CopyColumnPayload): Promise<CopyColumnResult> {
    const { sourceNode, parentId, globalSettings, overridesSettings } = payload;
    let newColumnNode: browser.bookmarks.BookmarkTreeNode;

    try {
      this.bookmarksEventService.registerInternalCreate();
      newColumnNode = await this.bookmarksApiService.addColumn({ pageId: parentId });
    } catch (error) {
      this.bookmarksEventService.cancelInternalCreate();
      throw error;
    }

    const groupsIds: string[] = [];
    const groups: Group[] = [];
    const bookmarks: Bookmark[] = [];
    for (const child of sourceNode.children ?? []) {
      if (child.url) {
        continue;
      } else {
        const result = await this.copyGroup({
          sourceNode: child,
          newParentId: newColumnNode.id,
          globalSettings,
          overridesSettings,
        });
        groups.push(result.group, ...result.nestedGroups);
        bookmarks.push(...result.bookmarks);
        groupsIds.push(result.group.id);
      }
    }

    const column: Column = {
      id: newColumnNode.id,
      parentId,
      index: newColumnNode.index!,
      groupsIds,
    };
    return { column, groups, bookmarks };
  }

  async copyPage(payload: CopyPagePayload): Promise<CopyPageResult> {
    const { sourceNode, globalSettings, overridesSettings } = payload;
    let newPageNode: browser.bookmarks.BookmarkTreeNode;

    try {
      this.bookmarksEventService.registerInternalCreate();
      newPageNode = await this.bookmarksApiService.addPage({ title: `${sourceNode.title} (copy)` });
    } catch (error) {
      this.bookmarksEventService.cancelInternalCreate();
      throw error;
    }

    const overriddenSettings = overridesSettings.pages[sourceNode.id];
    if (overriddenSettings) {
      await this.storageService.updatePageOverride({ pageId: newPageNode.id, settings: overriddenSettings });
    }

    const columnsIds: string[] = [];
    const columns: Column[] = [];
    const groups: Group[] = [];
    const bookmarks: Bookmark[] = [];
    for (const child of sourceNode.children ?? []) {
      if (child.url) {
        continue;
      } else {
        const result = await this.copyColumn({
          sourceNode: child,
          parentId: newPageNode.id,
          globalSettings,
          overridesSettings,
        });
        columns.push(result.column);
        groups.push(...result.groups);
        bookmarks.push(...result.bookmarks);
        columnsIds.push(result.column.id);
      }
    }

    const title = newPageNode.title;
    const page: Page = {
      id: newPageNode.id,
      parentId: newPageNode.parentId!,
      index: newPageNode.index!,
      title,
      columnsIds,
      ...globalSettings.pages,
      ...overriddenSettings,
    };
    return { page, columns, groups, bookmarks };
  }
}
