import { isValidTopics, type Topic } from './workspace'

export const DIMENSIONS = [
  { key: 'coverage', label: 'Coverage', levels: ['Not started', 'Partly covered', 'Fully covered'] },
  { key: 'learning', label: 'Learning', levels: ['Not started', 'Learning', 'Understood', 'Can explain it'] },
  { key: 'practice', label: 'Practice', levels: ['None', 'Started', 'Regular', 'Thorough'] },
  { key: 'revision', label: 'Revision', levels: ['Not revised', 'Revised once', 'Revised twice', 'Revised 3+ times'] },
  { key: 'mastery', label: 'Mastery', levels: ['Not assessed', 'Developing', 'Proficient', 'Mastered'] },
] as const

export type Dimension = (typeof DIMENSIONS)[number]['key']
export type Progress = Record<Dimension, number>
export type Chapter = { id: number; name: string; completed: boolean; progress: Progress; catalogueId?: string
  topics?: Topic[]; difficulty?: number; confidence?: number; notes?: string }
export type Subject = { id: number; name: string; chapters: Chapter[]; catalogueId?: string }

export const KEY = 'studyos-subjects'
const BACKUP_KEY = 'studyos-subjects-backup-v1'

// Missing or invalid values start at 0. Nothing is inferred from "completed".
export function toProgress(saved?: Partial<Progress>): Progress {
  const result: Progress = { coverage: 0, learning: 0, practice: 0, revision: 0, mastery: 0 }
  for (const { key, levels } of DIMENSIONS) {
    const value = saved?.[key]
    if (typeof value === 'number' && Number.isInteger(value) && value >= 0 && value < levels.length) {
      result[key] = value
    }
  }
  return result
}

type StoredChapter = Omit<Chapter, 'progress'> & { progress?: Partial<Progress> }
type StoredSubject = Omit<Subject, 'chapters'> & { chapters: StoredChapter[] }

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function hasIdAndName(value: unknown): value is Record<string, unknown> {
  return isRecord(value)
    && typeof value.id === 'number' && Number.isSafeInteger(value.id) && value.id > 0
    && typeof value.name === 'string' && value.name.trim() !== ''
}

// Progress may be absent (older data), but a saved value must never be invalid.
function isStoredProgress(value: unknown) {
  if (value === undefined) return true
  if (!isRecord(value)) return false
  return DIMENSIONS.every(({ key, levels }) => {
    const level = value[key]
    return level === undefined
      || (typeof level === 'number' && Number.isInteger(level) && level >= 0 && level < levels.length)
  })
}

function isValidExtras(c: Record<string, unknown>) {
  return ['difficulty', 'confidence'].every(k => c[k] === undefined || typeof c[k] === 'number')
    && ['notes', 'catalogueId'].every(k => c[k] === undefined || typeof c[k] === 'string')
}

function isStoredChapter(value: unknown): value is StoredChapter {
  return hasIdAndName(value) && typeof value.completed === 'boolean' && isStoredProgress(value.progress) && isValidTopics((value as { topics?: unknown }).topics) && isValidExtras(value)
}

export function isStoredSubject(value: unknown): value is StoredSubject {
  return hasIdAndName(value) && Array.isArray(value.chapters) && value.chapters.every(isStoredChapter)
}

export function loadData(): { subjects: Subject[]; error: string } {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw === null) return { subjects: [], error: '' }
    const data: unknown = JSON.parse(raw)
    if (!Array.isArray(data) || !data.every(isStoredSubject)) {
      throw new Error('Unexpected data shape')
    }

    const needsMigration = data.some(s => s.chapters.some(c =>
      DIMENSIONS.some(({ key }) => c.progress?.[key] === undefined)))
    if (localStorage.getItem(`${KEY}-backup-before-phase2`) === null) {
      localStorage.setItem(`${KEY}-backup-before-phase2`, raw)
    }
    // Keep the first untouched copy. If this write fails, we stop before changing anything.
    if (needsMigration && localStorage.getItem(BACKUP_KEY) === null) {
      localStorage.setItem(BACKUP_KEY, raw)
    }
    return {
      subjects: data.map(s => ({
        ...s,
        chapters: s.chapters.map(c => ({ ...c, progress: toProgress(c.progress) })),
      })),
      error: '',
    }
  } catch {
    return {
      subjects: [],
      error: 'Your saved data could not be loaded safely. It has not been changed, and editing is turned off.',
    }
  }
}


export function parseBackup(text: string): { subjects: Subject[]; exportedAt: string } {
  const data = JSON.parse(text)
  if (data?.app !== 'StudyOS' || data.version !== 1) throw new Error('This is not a StudyOS version 1 backup.')
  const list: unknown = data.subjects
  if (!Array.isArray(list) || !list.every(isStoredSubject)) throw new Error('The backup has missing or invalid fields.')
  const unique = (ids: number[]) => new Set(ids).size === ids.length
  if (!unique(list.map(s => s.id)) || !list.every(s => unique(s.chapters.map(c => c.id)))) {
    throw new Error('The backup contains duplicate records.')
  }
  return {
    exportedAt: String(data.exportedAt),
    subjects: list.map(s => ({ ...s, chapters: s.chapters.map(c => ({ ...c, progress: toProgress(c.progress) })) })),
  }
}
