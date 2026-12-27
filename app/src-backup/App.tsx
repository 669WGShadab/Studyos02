import { useEffect, useState, type FormEvent } from 'react'
import './App.css'
import CataloguePanel from './CataloguePanel'

const DIMENSIONS = [
  { key: 'coverage', label: 'Coverage', levels: ['Not started', 'Partly covered', 'Fully covered'] },
  { key: 'learning', label: 'Learning', levels: ['Not started', 'Learning', 'Understood', 'Can explain it'] },
  { key: 'practice', label: 'Practice', levels: ['None', 'Started', 'Regular', 'Thorough'] },
  { key: 'revision', label: 'Revision', levels: ['Not revised', 'Revised once', 'Revised twice', 'Revised 3+ times'] },
  { key: 'mastery', label: 'Mastery', levels: ['Not assessed', 'Developing', 'Proficient', 'Mastered'] },
] as const

type Dimension = (typeof DIMENSIONS)[number]['key']
type Progress = Record<Dimension, number>
export type Chapter = { id: number; name: string; completed: boolean; progress: Progress; catalogueId?: string }
export type Subject = { id: number; name: string; chapters: Chapter[]; catalogueId?: string }

const KEY = 'studyos-subjects'
const BACKUP_KEY = 'studyos-subjects-backup-v1'

// Missing or invalid values start at 0. Nothing is inferred from "completed".
function toProgress(saved?: Partial<Progress>): Progress {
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

function isStoredChapter(value: unknown): value is StoredChapter {
  return hasIdAndName(value) && typeof value.completed === 'boolean' && isStoredProgress(value.progress)
}

function isStoredSubject(value: unknown): value is StoredSubject {
  return hasIdAndName(value) && Array.isArray(value.chapters) && value.chapters.every(isStoredChapter)
}

function loadData(): { subjects: Subject[]; error: string } {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw === null) return { subjects: [], error: '' }
    const data: unknown = JSON.parse(raw)
    if (!Array.isArray(data) || !data.every(isStoredSubject)) {
      throw new Error('Unexpected data shape')
    }

    const needsMigration = data.some(s => s.chapters.some(c =>
      DIMENSIONS.some(({ key }) => c.progress?.[key] === undefined)))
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

const NAVIGATION = [
  'Dashboard', 'Subjects', 'Study Planner', 'Resources', 'Revision',
  'Practice', 'Assignments', 'Examinations', 'Notes', 'Analytics',
]

function App() {
  const [initial] = useState(loadData)
  const [page, setPage] = useState('Dashboard')
  const [subjects, setSubjects] = useState<Subject[]>(initial.subjects)
  const [saveError, setSaveError] = useState('')
  const [subjectName, setSubjectName] = useState('')
  const [chapterName, setChapterName] = useState('')
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const readOnly = initial.error !== ''
  useEffect(() => {
    if (readOnly) return

    try {
      localStorage.setItem(KEY, JSON.stringify(subjects))
    } catch {
      const timeoutId = window.setTimeout(() => {
        setSaveError('Changes could not be saved. Browser storage may be full or blocked.')
      }, 0)
      return () => window.clearTimeout(timeoutId)
    }
  }, [subjects, readOnly])
  const selected = subjects.find(s => s.id === selectedId)
  const chapters = subjects.flatMap(s => s.chapters)
  const completedCount = chapters.filter(c => c.completed).length

  function addSubject(e: FormEvent) {
    e.preventDefault()
    if (readOnly || !subjectName.trim()) return
    const subject: Subject = { id: Date.now(), name: subjectName.trim(), chapters: [] }
    setSubjects(previous => [...previous, subject])
    setSelectedId(subject.id)
    setSubjectName('')
  }

  function updateSelected(change: (chapters: Chapter[]) => Chapter[]) {
    setSubjects(previous => previous.map(s =>
      s.id === selectedId ? { ...s, chapters: change(s.chapters) } : s))
  }

  function addChapter(e: FormEvent) {
    e.preventDefault()
    if (readOnly || !chapterName.trim() || !selected) return
    const chapter: Chapter = {
      id: Date.now(), name: chapterName.trim(), completed: false, progress: toProgress(),
    }
    updateSelected(list => [...list, chapter])
    setChapterName('')
  }

  function updateChapter(id: number, change: (chapter: Chapter) => Chapter) {
    updateSelected(list => list.map(c => (c.id === id ? change(c) : c)))
  }

  function deleteSubject(id: number) {
    if (!window.confirm('Delete this subject and its chapters?')) return
    setSubjects(previous => previous.filter(s => s.id !== id))
    if (selectedId === id) setSelectedId(null)
  }

  const stats: [string, number][] = [
    ['Total subjects', subjects.length],
    ['Total chapters', chapters.length],
    ['Marked complete', completedCount],
    ['Not marked complete', chapters.length - completedCount],
  ]

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">StudyOS<span>.</span></div>
        <p className="sidebar-label">WORKSPACE</p>
        <nav>
          {NAVIGATION.map(item => (
            <button
              key={item}
              className={page === item ? 'nav-item active' : 'nav-item'}
              aria-current={page === item ? 'page' : undefined}
              onClick={() => setPage(item)}
            >
              {item}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <p>ACADEMIC LIFE MANAGEMENT</p>
          <span>StudyOS · Version 1.0</span>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <span>Workspace / {page}</span>
          <span className="local-badge">● Local workspace</span>
        </header>

        <section className="content">
          <div className="welcome">
            <div>
              <p className="eyebrow">YOUR ACADEMIC WORKSPACE</p>
              <h1>{page}</h1>
              <p className="subtitle">Organize your learning. Track your progress. Stay consistent.</p>
            </div>
          </div>

          {(initial.error || saveError) && (
            <p className="error-banner" role="alert">{initial.error || saveError}</p>
          )}

          {(page === 'Dashboard' || page === 'Subjects') && (
            <div className="stats">
              {stats.map(([label, value]) => (
                <div className="stat-card" key={label}>
                  <span>{label}</span>
                  <strong>{value}</strong>
                </div>
              ))}
            </div>
          )}

          {page === 'Subjects' && !readOnly && (
            <CataloguePanel subjects={subjects} onImport={setSubjects} />
          )}

          {page === 'Subjects' && (
            <div className="dashboard-grid subjects-grid">
              <section className="panel">
                <h2>My Subjects</h2>
                <form className="task-form" onSubmit={addSubject}>
                  <input
                    value={subjectName}
                    onChange={e => setSubjectName(e.target.value)}
                    placeholder="Enter subject name..."
                    aria-label="Subject name"
                    disabled={readOnly}
                  />
                  <button type="submit" disabled={readOnly}>Add subject</button>
                </form>
                {subjects.length === 0 && (
                  <p className="empty-state">No subjects yet. Add your first subject.</p>
                )}
                {subjects.map(subject => (
                  <div className="subject-item" key={subject.id}>
                    <button
                      className={selectedId === subject.id ? 'subject-select selected' : 'subject-select'}
                      aria-pressed={selectedId === subject.id}
                      onClick={() => { setSelectedId(subject.id); setChapterName('') }}
                    >
                      <strong>{subject.name}</strong>
                      <span>{subject.chapters.length} chapters</span>
                    </button>
                    <button
                      className="delete-button"
                      onClick={() => deleteSubject(subject.id)}
                      aria-label={`Delete ${subject.name}`}
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </section>

              <section className="panel">
                <h2>{selected ? selected.name : 'Chapters'}</h2>
                {!selected ? (
                  <p className="empty-state">Select a subject to manage its chapters.</p>
                ) : (
                  <>
                    <form className="task-form" onSubmit={addChapter}>
                      <input
                        value={chapterName}
                        onChange={e => setChapterName(e.target.value)}
                        placeholder="Enter chapter name..."
                        aria-label="Chapter name"
                      />
                      <button type="submit">Add</button>
                    </form>
                    {selected.chapters.length === 0 && (
                      <p className="empty-state">No chapters added yet.</p>
                    )}
                    {selected.chapters.map(chapter => (
                      <article className="chapter-card" key={chapter.id}>
                        <label className="task-item">
                          <input
                            type="checkbox"
                            checked={chapter.completed}
                            onChange={() => updateChapter(chapter.id, c => ({ ...c, completed: !c.completed }))}
                          />
                          <span className={chapter.completed ? 'completed' : ''}>{chapter.name}</span>
                          <small>Mark complete</small>
                        </label>
                        <div className="progress-grid">
                          {DIMENSIONS.map(({ key, label, levels }) => (
                            <label key={key}>
                              {label}
                              <select
                                value={chapter.progress[key]}
                                onChange={e => {
                                  const value = Number(e.target.value)
                                  updateChapter(chapter.id, c => ({ ...c, progress: { ...c.progress, [key]: value } }))
                                }}
                              >
                                {levels.map((level, index) => (
                                  <option key={level} value={index}>{level}</option>
                                ))}
                              </select>
                              <meter min={0} max={levels.length - 1} value={chapter.progress[key]} aria-hidden="true" />
                            </label>
                          ))}
                        </div>
                      </article>
                    ))}
                  </>
                )}
              </section>
            </div>
          )}

          {!['Dashboard', 'Subjects'].includes(page) && (
            <section className="panel">
              <h2>{page}</h2>
              <p>This module is next in development.</p>
            </section>
          )}
        </section>
      </main>
    </div>
  )
}

export default App