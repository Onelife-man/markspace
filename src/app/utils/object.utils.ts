/**
 * Picks specified keys from an object and returns a new object with only those keys.
 * @param obj - The source object.
 * @param keys - The keys to pick.
 * @returns A new object containing only the specified keys.
 */
export function pick<T extends object, K extends keyof T>(obj: T, keys: readonly K[]): Pick<T, K> {
  const result = {} as Pick<T, K>;
  for (const key of keys) {
    if (key in obj) {
      result[key] = obj[key];
    }
  }
  return result;
}

/**
 * Returns an array of keys from an object.
 * @param keysMap - An object where the keys are the keys to extract from the object.
 * @returns An array of keys from the object.
 */
export function keysOf<T extends object>(keysMap: Record<keyof T, true>): (keyof T)[] {
  return Object.keys(keysMap) as (keyof T)[];
}
