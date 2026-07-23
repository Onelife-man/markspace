import { StorageKey } from "@app/types/storage.types";

/**
 * Gets the last page id from the local storage.
 * This function returns the last page id that was set by setLastPageId.
 * If no page id has been set, this function returns undefined.
 * @returns {Promise<string | undefined>} - A promise that resolves with the last page id or undefined if none has been set.
 */
export async function getLastPageId(): Promise<string | undefined> {
  return (
    (await browser.storage.local.get(StorageKey.LAST_PAGE_ID)) as {
      [StorageKey.LAST_PAGE_ID]?: string;
    }
  )[StorageKey.LAST_PAGE_ID];
}

/**
 * Set the last page id in the local storage.
 * This is useful when the user switches pages to remember which page was last viewed.
 * @param {string} payload.pageId - The id of the page to set.
 * @returns {Promise<void>} - A promise that resolves when the operation is complete
 */
export async function setLastPageId(payload: { pageId: string }): Promise<void> {
  await browser.storage.local.set({ [StorageKey.LAST_PAGE_ID]: payload.pageId });
}

/**
 * Clears the last page id from the local storage.
 * @returns {Promise<void>} - A promise that resolves when the operation is complete
 */
export async function clearLastPageId(): Promise<void> {
  await browser.storage.local.remove(StorageKey.LAST_PAGE_ID);
}

/**
 * Clears the last page id if the given page id matches the current last page id
 * @param {string} payload.pageId - The page id to check against
 * @returns {Promise<void>} - A promise that resolves when the operation is complete
 */
export async function clearLastPageIdIfCurrent(payload: { pageId: string }): Promise<void> {
  const lastPageId = await getLastPageId();
  if (lastPageId === payload.pageId) {
    await clearLastPageId();
  }
}
