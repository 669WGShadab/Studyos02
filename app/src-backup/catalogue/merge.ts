import type { CatalogueSubject } from './hsc'
import type { Chapter, Subject } from '../App'

const norm = (s: string) => s.normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase()

export function findSubject(subjects: Subject[], item: CatalogueSubject) {
  const names = [item.name, ...(item.aliases ?? [])].map(norm)
  return subjects.find(s => s.catalogueId === item.id) ?? subjects.find(s => names.includes(norm(s.name)))
}

// Only adds what is missing. Existing names, ticks and progress are never changed.
export function mergeCatalogue(subjects: Subject[], items: CatalogueSubject[]): Subject[] {
  let nextId = Math.max(Date.now(), ...subjects.flatMap(s => [s.id, ...s.chapters.map(c => c.id)])) + 1
  let result = subjects
  for (const item of items) {
    const found = findSubject(result, item)
    const chapters: Chapter[] = [...(found?.chapters ?? [])]
    item.chapters.forEach((name, i) => {
      const catalogueId = `${item.id}:${i + 1}`
      if (chapters.some(c => c.catalogueId === catalogueId || norm(c.name) === norm(name))) return
      chapters.push({
        id: nextId++, catalogueId, name, completed: false,
        progress: { coverage: 0, learning: 0, practice: 0, revision: 0, mastery: 0 },
      })
    })
    const subject: Subject = found
      ? { ...found, catalogueId: found.catalogueId ?? item.id, chapters }
      : { id: nextId++, catalogueId: item.id, name: item.name, chapters }
    result = found ? result.map(s => (s === found ? subject : s)) : [...result, subject]
  }
  return result
}
