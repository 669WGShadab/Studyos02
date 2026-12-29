import { useEffect, useState } from 'react'
import './App.css'
import Backup from './Backup'
import Dashboard from './Dashboard'
import SubjectList from './SubjectList'
import SubjectPage from './SubjectPage'
import './pages.css'
import Quiz from './Quiz'
import Settings from './Settings'
import Revision from './Revision'
import Library, { PAGES } from './Library'
import Analytics from './Analytics'
import Planner from './Planner'
import Timer from './Timer'
import AppShell from './shell/AppShell'
import { KEY, loadData, type Subject } from './storage'
import { insertAt, type Topic } from './workspace'

export type { Chapter, Subject } from './storage'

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
  const [status, setStatus] = useState('')
  const [undo, setUndo] = useState<Undo[]>([])
  const [theme, setTheme] = useState(() => typeof window === 'undefined' ? 'light' : initialTheme())
  const readOnly = initial.error !== ''
  const open = subjects.find(s => s.id === openId)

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

  return (
    <AppShell page={page} detail={page === 'Subjects' ? open?.name : undefined} status={readOnly ? 'Editing off' : status}
      subjects={subjects} theme={theme} onTheme={toggleTheme}
      onNavigate={next => { setPage(next); setOpenId(null) }}
      onOpen={id => { setPage('Subjects'); setOpenId(id) }}>
        <section className="content">
          <h1>{page === 'Subjects' ? 'My subjects' : page}</h1>
          {initial.error && <p className="error-banner" role="alert">{initial.error}</p>}
          {page === 'Dashboard' && !readOnly && (
            <Dashboard subjects={subjects} onSubjects={() => setPage('Subjects')}
              onOpen={id => { setPage('Subjects'); setOpenId(id) }} />
          )}
          {page === 'Planner' && !readOnly && <Planner subjects={subjects} />}
          {page === 'Study timer' && !readOnly && <Timer subjects={subjects} />}
          {page in PAGES && !readOnly && <Library key={page} page={page as keyof typeof PAGES} subjects={subjects} />}
          {page === 'Analytics' && !readOnly && <Analytics subjects={subjects} />}
          {page === 'Revision' && !readOnly && (
            <Revision subjects={subjects} onNavigate={setPage} onRevised={(subjectId, chapterId) => update(subjectId, s => ({
              ...s, chapters: s.chapters.map(c => c.id !== chapterId ? c
                : { ...c, progress: { ...c.progress, revision: Math.min(3, c.progress.revision + 1) } }) }))} />
          )}
          {page === 'Quiz' && !readOnly && <Quiz subjects={subjects} />}
          {page === 'Settings' && <Settings theme={theme} onTheme={toggleTheme} onBackup={() => setPage('Backup & Restore')} />}
          {page === 'Backup & Restore' && (
            <Backup subjects={subjects} readOnly={readOnly}
              onRestore={next => { setSubjects(next); setUndo([]) }} />
          )}
          {page === 'Subjects' && !readOnly && (open ? (
            <SubjectPage key={open.id} subject={open} onChange={change => update(open.id, change)}
              onDelete={(chapterId, topicId) => remove(open.id, chapterId, topicId)} />
          ) : (
            <SubjectList subjects={subjects} setSubjects={setSubjects} onOpen={setOpenId} onRemove={remove} />
          ))}
        </section>
        {undo.length > 0 && (
          <div className="toast" role="status">
            Deleted “{undo[undo.length - 1].label}”
            <button type="button" onClick={undoLast}>Undo</button>
            <button type="button" onClick={() => setUndo([])}>Dismiss</button>
          </div>
        )}
    </AppShell>
  )
}

export default App
