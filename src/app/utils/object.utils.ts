export function pick<T extends object, K extends keyof T>(obj: T, keys: readonly K[]): Pick<T, K> {
  const result = {} as Pick<T, K>;
  for (const key of keys) {
    if (key in obj) {
      result[key] = obj[key];
    }
  }
  return result;
}

export function keysOf<T extends object>(keysMap: Record<keyof T, true>): (keyof T)[] {
  return Object.keys(keysMap) as (keyof T)[];
}
