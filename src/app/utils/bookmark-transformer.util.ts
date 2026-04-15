import type { BookmarkNode } from "@app/types/bookmarks";
import type { ColumnNode } from "@app/types/columns";
import type { GroupChild, GroupNode } from "@app/types/groups";
import type { PageNode } from "@app/types/pages";

type NodeType = "page" | "column" | "group" | "bookmark";

interface Result {
  pagesNode: PageNode[];
  columnsNode: ColumnNode[];
  groupsNode: GroupNode[];
  bookmarksNode: BookmarkNode[];
}

export function flattenBookmarks(payload: { rootTree: browser.bookmarks.BookmarkTreeNode }): Result {
  const result: Result = {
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
    processNode({ node: child, expectedType: "page", result });
  }

  return result;
}

function isBookmarkNode(node: browser.bookmarks.BookmarkTreeNode): boolean {
  return Boolean(node.url);
}

function isFolderNode(node: browser.bookmarks.BookmarkTreeNode): boolean {
  return !node.url && Boolean(node.children);
}

function processNode(payload: {
  node: browser.bookmarks.BookmarkTreeNode;
  expectedType: NodeType;
  result: Result;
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

      children.forEach(child => processNode({ node: child, expectedType: "column", result: result }));
      break;
    }
    case "column": {
      result.columnsNode.push({
        id: node.id,
        parentId: node.parentId!,
        index: node.index!,
        groupsIds: children.map(child => child.id),
      });

      children.forEach(child => processNode({ node: child, expectedType: "group", result: result }));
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
        processNode({ node: child, expectedType: childType, result });
      });
      break;
    }
  }
}
