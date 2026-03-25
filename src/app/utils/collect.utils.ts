export function collectNestedIds(payload: { node: browser.bookmarks.BookmarkTreeNode }): {
  nestedGroupIds: string[];
  nestedBookmarkIds: string[];
} {
  if (payload.node.children?.length) {
    const { nestedGroupIds, nestedBookmarkIds } = traverse({ children: payload.node.children });
    return { nestedGroupIds, nestedBookmarkIds };
  }
  return { nestedGroupIds: [], nestedBookmarkIds: [] };
}

export function collectPageNestedIds(payload: { node: browser.bookmarks.BookmarkTreeNode }): {
  nestedBookmarkIds: string[];
  nestedGroupIds: string[];
  nestedColumnIds: string[];
} {
  const nestedColumnIds: string[] = [];
  for (const column of payload.node.children ?? []) {
    nestedColumnIds.push(column.id);
    if (column.children?.length) {
      const { nestedGroupIds, nestedBookmarkIds } = traverse({ children: column.children });
      return { nestedBookmarkIds, nestedGroupIds, nestedColumnIds };
    }
  }
  return { nestedBookmarkIds: [], nestedGroupIds: [], nestedColumnIds: [] };
}

function traverse(payload: { children: browser.bookmarks.BookmarkTreeNode[] }): {
  nestedGroupIds: string[];
  nestedBookmarkIds: string[];
} {
  const nestedGroupIds: string[] = [];
  const nestedBookmarkIds: string[] = [];
  for (const child of payload.children) {
    if (child.url) {
      nestedBookmarkIds.push(child.id);
    } else {
      nestedGroupIds.push(child.id);
      if (child.children?.length) {
        const result = traverse({ children: child.children });
        nestedGroupIds.push(...result.nestedGroupIds);
        nestedBookmarkIds.push(...result.nestedBookmarkIds);
      }
    }
  }
  return { nestedGroupIds, nestedBookmarkIds };
}
