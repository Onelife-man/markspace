import type { EntityNodes, EntityType } from "@app/types/common.types";
import type { GroupChild } from "@app/types/groups.types";

export function flattenBookmarks(payload: { rootTree: browser.bookmarks.BookmarkTreeNode }): EntityNodes {
  const result: EntityNodes = {
    pagesNode: [],
    columnsNode: [],
    groupsNode: [],
    bookmarksNode: [],
  };

  const children = payload.rootTree.children;
  if (!children?.length) {
    return result;
  }

  for (const child of children) {
    mapNodeToEntities({ node: child, expectedType: "page", result });
  }

  return result;
}

function isBookmarkNode(node: browser.bookmarks.BookmarkTreeNode): boolean {
  return Boolean(node.url);
}

function isFolderNode(node: browser.bookmarks.BookmarkTreeNode): boolean {
  return !node.url && Boolean(node.children);
}

export function mapNodeToEntities(payload: {
  node: browser.bookmarks.BookmarkTreeNode;
  expectedType: EntityType;
  result: EntityNodes;
}): void {
  const { node, expectedType, result } = payload;

  if (expectedType === "bookmark") {
    if (!isBookmarkNode(node)) {
      console.warn(`Expected bookmark but got folder: ${node.title} (${node.id})`);
      return;
    }
    result.bookmarksNode.push({
      id: node.id,
      parentId: node.parentId!,
      index: node.index!,
      title: node.title,
      url: node.url!,
    });
    return;
  }

  if (!isFolderNode(node)) {
    console.warn(`Expected folder but got bookmark: ${node.title} (${node.id})`);
    return;
  }

  const children = node.children || [];

  switch (expectedType) {
    case "page": {
      result.pagesNode.push({
        id: node.id,
        parentId: node.parentId!,
        index: node.index!,
        title: node.title,
        columnsIds: children.map(child => child.id),
      });

      children.forEach(child => mapNodeToEntities({ node: child, expectedType: "column", result: result }));
      break;
    }
    case "column": {
      result.columnsNode.push({
        id: node.id,
        parentId: node.parentId!,
        index: node.index!,
        groupsIds: children.map(child => child.id),
      });

      children.forEach(child => mapNodeToEntities({ node: child, expectedType: "group", result: result }));
      break;
    }

    case "group": {
      const childIds: GroupChild[] = children.map(child => ({
        id: child.id,
        type: isBookmarkNode(child) ? "bookmark" : "group",
      }));

      result.groupsNode.push({
        id: node.id,
        parentId: node.parentId!,
        index: node.index!,
        title: node.title,
        childIds,
      });

      children.forEach(child => {
        const childType = isBookmarkNode(child) ? "bookmark" : "group";
        mapNodeToEntities({ node: child, expectedType: childType, result });
      });
      break;
    }
  }
}

export function uniqueId<T extends { id: string }>(items: T[]): T[] {
  return Array.from(new Map(items.map(item => [item.id, item])).values());
}
