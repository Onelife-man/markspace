import { DEFAULT_BOOKMARK_SETTINGS } from "@app/constants";
import type { BookmarksEventsService } from "@app/core/services/bookmarks-events.service";
import type { StorageService } from "@app/core/services/storage.service";
import type { BookmarksApiService } from "@app/domains/bookmarks/data-access/index";
import type { Bookmark, FullBookmarkSettings } from "@app/types/bookmarks";
import type { Column } from "@app/types/columns";
import type { Group, GroupChild, GroupSettings } from "@app/types/groups";
import type { Page, PageSettings } from "@app/types/pages";
import type { GlobalSettings, GroupsOverrideSettings, OverridesSettings } from "@app/types/settings";

interface CopyBookmarkPayload {
  bookmark: {
    id: string;
    title: string;
    url: string;
    parentId: string;
  };
  services: {
    bookmarksApiService: BookmarksApiService;
    storageService: StorageService;
    bookmarksEventService: BookmarksEventsService;
  };
}

interface CopyGroupPayload {
  sourceNode: browser.bookmarks.BookmarkTreeNode;
  newParentId: string;
  groupsOverrides: GroupsOverrideSettings;
  groupDefaultSettings: GroupSettings;
  services: {
    bookmarksApiService: BookmarksApiService;
    storageService: StorageService;
    bookmarksEventService: BookmarksEventsService;
  };
}

interface CopyColumnPayload {
  sourceNode: browser.bookmarks.BookmarkTreeNode;
  parentId: string;
  groupsOverrides: GroupsOverrideSettings;
  groupDefaultSettings: GroupSettings;
  services: {
    bookmarksApiService: BookmarksApiService;
    storageService: StorageService;
    bookmarksEventService: BookmarksEventsService;
  };
}

interface CopyPagePayload {
  sourceNode: browser.bookmarks.BookmarkTreeNode;
  globalSettings: GlobalSettings;
  overridesSettings: OverridesSettings;
  services: {
    bookmarksApiService: BookmarksApiService;
    storageService: StorageService;
    bookmarksEventService: BookmarksEventsService;
  };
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

export async function copyBookmarkAsync(payload: CopyBookmarkPayload): Promise<Bookmark> {
  const { id, title, url, parentId } = payload.bookmark;
  const { bookmarksApiService, storageService, bookmarksEventService } = payload.services;
  bookmarksEventService.registerInternalCreate();
  let newBookmark: browser.bookmarks.BookmarkTreeNode;
  try {
    newBookmark = await bookmarksApiService.addBookmark({ title, url, groupId: parentId });
  } catch (error) {
    bookmarksEventService.cancelInternalCreate();
    throw error;
  }
  const overriddenSettings = (await storageService.getBookmarksOverrides())[id];

  const inheritedSettings: FullBookmarkSettings = { ...DEFAULT_BOOKMARK_SETTINGS, ...overriddenSettings };
  if (overriddenSettings) {
    await storageService.updateBookmarkOverride({ bookmarkId: newBookmark.id, settings: overriddenSettings });
  }

  return {
    id: newBookmark.id,
    parentId: newBookmark.parentId!,
    index: newBookmark.index!,
    title: newBookmark.title!,
    url: newBookmark.url!,
    ...inheritedSettings,
  };
}

export async function copyGroupAsync(payload: CopyGroupPayload): Promise<CopyGroupResult> {
  const { sourceNode, newParentId, groupsOverrides, groupDefaultSettings } = payload;
  const { bookmarksApiService, storageService, bookmarksEventService } = payload.services;
  bookmarksEventService.registerInternalCreate();
  let newGroupNode: browser.bookmarks.BookmarkTreeNode;
  try {
    newGroupNode = await bookmarksApiService.addGroup({ title: sourceNode.title, parentId: newParentId });
  } catch (error) {
    bookmarksEventService.cancelInternalCreate();
    throw error;
  }
  const overriddenSettings = groupsOverrides[sourceNode.id];
  const inheritedSettings: GroupSettings = { ...groupDefaultSettings, ...overriddenSettings };
  if (overriddenSettings) {
    await storageService.updateGroupOverride({ groupId: newGroupNode.id, settings: overriddenSettings });
  }

  const childIds: GroupChild[] = [];
  const nestedGroups: Group[] = [];
  const bookmarks: Bookmark[] = [];
  for (const child of sourceNode.children ?? []) {
    if (child.url) {
      const { id, title, url } = child;
      const newBookmark = await copyBookmarkAsync({
        bookmark: { id, title, url, parentId: newGroupNode.id },
        services: { bookmarksApiService, storageService, bookmarksEventService },
      });
      bookmarks.push(newBookmark);
      childIds.push({ id: newBookmark.id, type: "bookmark" });
    } else {
      const result = await copyGroupAsync({
        sourceNode: child,
        newParentId: newGroupNode.id,
        groupsOverrides,
        groupDefaultSettings,
        services: { bookmarksApiService, storageService, bookmarksEventService },
      });
      nestedGroups.push(result.group, ...result.nestedGroups);
      bookmarks.push(...result.bookmarks);
      childIds.push({ id: result.group.id, type: "group" });
    }
  }

  const group: Group = {
    id: newGroupNode.id,
    parentId: newParentId,
    index: newGroupNode.index!,
    title: newGroupNode.title!,
    childIds,
    ...inheritedSettings,
  };
  return { group, nestedGroups, bookmarks };
}

export async function copyColumnAsync(payload: CopyColumnPayload): Promise<CopyColumnResult> {
  const { sourceNode, parentId, groupDefaultSettings, groupsOverrides } = payload;
  const { bookmarksApiService, storageService, bookmarksEventService } = payload.services;
  bookmarksEventService.registerInternalCreate();
  let newColumnNode: browser.bookmarks.BookmarkTreeNode;
  try {
    newColumnNode = await bookmarksApiService.addColumn({ pageId: parentId });
  } catch (error) {
    bookmarksEventService.cancelInternalCreate();
    throw error;
  }

  const groupsIds: string[] = [];
  const groups: Group[] = [];
  const bookmarks: Bookmark[] = [];
  for (const child of sourceNode.children ?? []) {
    if (child.url) {
      continue;
    } else {
      const result = await copyGroupAsync({
        sourceNode: child,
        newParentId: newColumnNode.id,
        groupsOverrides,
        groupDefaultSettings,
        services: { bookmarksApiService, storageService, bookmarksEventService },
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

export async function copyPageAsync(payload: CopyPagePayload): Promise<CopyPageResult> {
  const { sourceNode, globalSettings, overridesSettings } = payload;
  const { bookmarksApiService, storageService, bookmarksEventService } = payload.services;
  bookmarksEventService.registerInternalCreate();
  let newPage: browser.bookmarks.BookmarkTreeNode;
  try {
    newPage = await bookmarksApiService.addPage({ title: `${sourceNode.title} (copy)` });
  } catch (error) {
    bookmarksEventService.cancelInternalCreate();
    throw error;
  }
  const overriddenSettings = overridesSettings.pages[sourceNode.id];
  const inheritedSettings: PageSettings = { ...globalSettings.pages, ...overriddenSettings };
  if (overriddenSettings) {
    await storageService.updatePageOverride({ pageId: newPage.id, settings: overriddenSettings });
  }

  const columnsIds: string[] = [];
  const columns: Column[] = [];
  const groups: Group[] = [];
  const bookmarks: Bookmark[] = [];
  for (const child of sourceNode.children ?? []) {
    if (child.url) {
      continue;
    } else {
      const result = await copyColumnAsync({
        sourceNode: child,
        parentId: newPage.id,
        groupDefaultSettings: globalSettings.groups,
        groupsOverrides: overridesSettings.groups,
        services: { bookmarksApiService, storageService, bookmarksEventService },
      });
      columns.push(result.column);
      groups.push(...result.groups);
      bookmarks.push(...result.bookmarks);
      columnsIds.push(result.column.id);
    }
  }
  const title = newPage.title;
  const page: Page = {
    id: newPage.id,
    parentId: newPage.parentId!,
    index: newPage.index!,
    title,
    columnsIds,
    ...inheritedSettings,
  };
  return { page, columns, groups, bookmarks };
}
