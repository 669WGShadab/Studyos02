import { useEffect, useState, type FormEvent } from 'react'
import './App.css'
import Backup from './Backup'
import CataloguePanel from './CataloguePanel'
import SubjectView from './SubjectView'
import { InlineName, MoveButtons } from './controls'
import { CATALOGUE } from './catalogue/hsc'
import { KEY, loadData, type Subject } from './storage'
import { insertAt, move, type Topic } from './workspace'

export type { Chapter, Subject } from './storage'

const NAVIGATION = ['Dashboard', 'Subjects', 'Backup & Restore']

function initialTheme() {
  try {
    const saved = localStorage.getItem('studyos-theme')
    if (saved) return saved
  } catch { /* use the system preference */ }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

type Undo = { label: string; restore: (list: Subject[]) => Subject[] }

function App() {
  const [initial] = useState(loadData)
  const [page, setPage] = useState('Dashboard')
  const [subjects, setSubjects] = useState<Subject[]>(initial.subjects)
  const [openId, setOpenId] = useState<number | null>(null)
  const [name, setName] = useState('')
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [undo, setUndo] = useState<Undo[]>([])
  const [theme, setTheme] = useState(() => typeof window === 'undefined' ? 'light' : initialTheme())
  const readOnly = initial.error !== ''
  const open = subjects.find(s => s.id === openId)
  const chapters = subjects.flatMap(s => s.chapters)

  useEffect(() => {
    if (readOnly) return
    let next = 'Saved'
    try { localStorage.setItem(KEY, JSON.stringify(subjects)) }
    catch { next = 'Save failed. Browser storage may be full or blocked. Download a backup now.' }
    const timer = window.setTimeout(() => setStatus(next), 0)
    return () => window.clearTimeout(timer)
  }, [subjects, readOnly])

  useEffect(() => { document.documentElement.dataset.theme = theme }, [theme])

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    try { localStorage.setItem('studyos-theme', next) } catch { /* preference only */ }
  }

  function addSubject(e: FormEvent) {
    e.preventDefault()
    if (readOnly || !name.trim()) return
    const subject: Subject = { id: Date.now(), name: name.trim(), chapters: [] }
    setSubjects(list => [...list, subject])
    setName('')
  }

  const update = (id: number, change: (s: Subject) => Subject) =>
    setSubjects(list => list.map(s => s.id === id ? change(s) : s))

  function remove(subjectId: number, chapterId?: number, topicId?: number) {
    const si = subjects.findIndex(s => s.id === subjectId)
    const subject = subjects[si]
    if (!subject) return
    const ci = subject.chapters.findIndex(c => c.id === chapterId)
    const chapter = subject.chapters[ci]
    const ti = chapter?.topics?.findIndex(t => t.id === topicId) ?? -1
    const topic = chapter?.topics?.[ti]
    let entry: Undo
    if (topic) {
      const setTopics = (list: Subject[], change: (t: Topic[]) => Topic[]) => list.map(s => s.id !== subjectId ? s
        : { ...s, chapters: s.chapters.map(c => c.id !== chapterId ? c : { ...c, topics: change(c.topics ?? []) }) })
      setSubjects(list => setTopics(list, t => t.filter(x => x.id !== topicId)))
      entry = { label: topic.name, restore: list => setTopics(list, t => insertAt(t, topic, ti)) }
    } else if (chapter) {
      update(subjectId, s => ({ ...s, chapters: s.chapters.filter(c => c.id !== chapterId) }))
      entry = { label: chapter.name, restore: list => list.map(s => s.id === subjectId
        ? { ...s, chapters: insertAt(s.chapters, chapter, ci) } : s) }
    } else {
      setSubjects(list => list.filter(s => s.id !== subjectId))
      entry = { label: subject.name, restore: list => insertAt(list, subject, si) }
    }
    setUndo(list => [...list, entry])
  }

  function undoLast() {
    const last = undo[undo.length - 1]
    const restored = last.restore(subjects)
    // A topic or chapter cannot return while its parent is still deleted.
    if (JSON.stringify(restored) === JSON.stringify(subjects)) {
      setStatus(`Could not restore "${last.label}": its parent was deleted.`)
    } else setSubjects(restored)
    setUndo(list => list.slice(0, -1))
  }

  const stats: [string, number][] = [
    ['Subjects', subjects.length],
    ['Chapters', chapters.length],
    ['Marked complete', chapters.filter(c => c.completed).length],
    ['Fully covered', chapters.filter(c => c.progress.coverage === 2).length],
  ]
  const q = query.trim().toLowerCase()
  const shown = subjects.filter(s => [s.name, ...s.chapters.map(c => c.name)].some(n => n.toLowerCase().includes(q)))

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">StudyOS<span>.</span></div>
        <nav>
          {NAVIGATION.map(item => (
            <button key={item} className={page === item ? 'nav-item active' : 'nav-item'}
              aria-current={page === item ? 'page' : undefined}
              onClick={() => { setPage(item); setOpenId(null) }}>
              {item}
            </button>
          ))}
        </nav>
      </aside>
      <main className="main">
        <header className="topbar">
          <span role="status">{readOnly ? 'Editing off' : status}</span>
          <button type="button" className="small-button" onClick={toggleTheme}>
            {theme === 'dark' ? 'Light theme' : 'Dark theme'}
          </button>
        </header>
        <section className="content">
          <h1>{page}</h1>
          {initial.error && <p className="error-banner" role="alert">{initial.error}</p>}
          {page === 'Dashboard' && (
            <div className="stats">
              {stats.map(([label, value]) => (
                <div className="stat-card" key={label}><span>{label}</span><strong>{value}</strong></div>
              ))}
            </div>
          )}
          {page === 'Backup & Restore' && (
            <Backup subjects={subjects} readOnly={readOnly}
              onRestore={next => { setSubjects(next); setUndo([]) }} />
          )}
          {page === 'Subjects' && !readOnly && (open ? (
            <>
              <button type="button" className="small-button back" onClick={() => setOpenId(null)}>← All subjects</button>
              <SubjectView key={open.id} subject={open} onChange={change => update(open.id, change)}
                onDelete={(chapterId, topicId) => remove(open.id, chapterId, topicId)} />
            </>
          ) : (
            <>
              <CataloguePanel subjects={subjects} onImport={setSubjects} />
              <form className="task-form" onSubmit={addSubject}>
                <input value={name} onChange={e => setName(e.target.value)} placeholder="New subject name..." aria-label="Subject name" />
                <button type="submit">Add subject</button>
              </form>
              <input className="search" type="search" placeholder="Search subjects or chapters..."
                aria-label="Search subjects or chapters" value={query} onChange={e => setQuery(e.target.value)} />
              {shown.length === 0 && <p className="empty-state">No subjects to show.</p>}
              <div className="cards">
                {shown.map(subject => {
                  const info = CATALOGUE.find(c => c.id === subject.catalogueId)
                  const total = subject.chapters.length
                  const index = subjects.indexOf(subject)
                  const bars: [string, number][] = [
                    ['Fully covered', subject.chapters.filter(c => c.progress.coverage === 2).length],
                    ['Understood', subject.chapters.filter(c => c.progress.learning >= 2).length],
                  ]
                  return (
                    <article className="panel subject-card" key={subject.id}>
                      <h2>{subject.name}</h2>
                      <p className="sources">
                        {info ? `${info.compulsory ? 'Compulsory' : 'Elective or optional'} · ` : ''}
                        {total} chapters · {subject.chapters.filter(c => c.completed).length} completed
                      </p>
                      {bars.map(([label, n]) => (
                        <label key={label}>{label}: {n}/{total}<meter min={0} max={total || 1} value={n} /></label>
                      ))}
                      <div className="chapter-actions">
                        <button type="button" className="import-button" onClick={() => setOpenId(subject.id)}>Open</button>
                        <MoveButtons index={index} count={subjects.length}
                          onMove={step => setSubjects(list => move(list, index, step))} />
                        <InlineName name={subject.name} onSave={next => update(subject.id, s => ({ ...s, name: next }))} />
                        <button type="button" className="delete-button" onClick={() => remove(subject.id)}>Delete</button>
                      </div>
                    </article>
                  )
                })}
              </div>
            </>
          ))}
        </section>
        {undo.length > 0 && (
          <div className="toast" role="status">
            Deleted “{undo[undo.length - 1].label}”
            <button type="button" onClick={undoLast}>Undo</button>
            <button type="button" onClick={() => setUndo([])}>Dismiss</button>
          </div>
        )}
      </main>
    </div>
  )
}

export default App
