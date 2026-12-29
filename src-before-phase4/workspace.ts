export type Topic = { id: number; name: string; status: number }

export const TOPIC_LEVELS = ['Not started', 'Learning', 'Understood', 'Can explain it']

export function move<T>(list: T[], index: number, step: -1 | 1): T[] {
  const target = index + step
  if (target < 0 || target >= list.length) return list
  const next = [...list]
  ;[next[index], next[target]] = [next[target], next[index]]
  return next
}

export function isValidTopics(value: unknown): boolean {
  return value === undefined || (Array.isArray(value) && value.every(t =>
    t && Number.isSafeInteger(t.id) && t.id > 0 && typeof t.name === 'string' && t.name.trim() !== ''
    && Number.isInteger(t.status) && t.status >= 0 && t.status < TOPIC_LEVELS.length))
}

// Puts a deleted record back without overwriting anything changed since.
export function insertAt<T extends { id: number }>(list: T[], item: T, index: number): T[] {
  return list.some(x => x.id === item.id) ? list : [...list.slice(0, index), item, ...list.slice(index)]
}
