import { useState, type FormEvent } from 'react'
import { STATUSES, day, loadWork, useWork, type Task } from './work'
import type { Subject } from './storage'

const KINDS = ['Assignment', 'Study block', 'Class', 'Revision', 'Exam', 'Personal']

export function Today() {
  const { work, error } = loadWork()
  if (error) return <p className="error-banner">{error}</p>
  const today = day()
  const open = work.tasks.filter(t => t.status !== 'Completed')
  const minutes = Math.round(work.sessions.filter(s => day(new Date(s.endedAt)) === today).reduce((n, s) => n + s.seconds, 0) / 60)
  return <p className="panel section">
    Today: <strong>{minutes} min</strong> studied, <strong>{open.filter(t => t.due === today).length}</strong> due,{' '}
    <strong>{open.filter(t => t.due < today).length}</strong> overdue.
  </p>
}

export default function Planner({ subjects }: { subjects: Subject[] }) {
  const { work, error, save } = useWork()
  const [view, setView] = useState('List')
  const [week, setWeek] = useState(0)
  const [month, setMonth] = useState(0)
  const [title, setTitle] = useState('')
  const [kind, setKind] = useState(KINDS[0])
  const [due, setDue] = useState(day())
  const [priority, setPriority] = useState('Normal')
  const [subjectId, setSubjectId] = useState(0)
  const [removed, setRemoved] = useState<Task | null>(null)
  const today = day()

  function add(e: FormEvent) {
    e.preventDefault()
    if (!title.trim() || !due) return
    const task: Task = { id: Date.now(), title: title.trim(), kind, due, priority, status: STATUSES[0], subjectId: subjectId || undefined }
    if (save(w => ({ ...w, tasks: [...w.tasks, task] }))) setTitle('')
  }
  const item = (t: Task) => (
    <div className="task-row" key={t.id}>
      <span className={t.status === 'Completed' ? 'completed' : ''}>
        <strong>{t.title}</strong>
        <small>{[t.kind, subjects.find(s => s.id === t.subjectId)?.name, t.due, `${t.priority} priority`].filter(Boolean).join(' · ')}
          {t.due < today && t.status !== 'Completed' && <b className="overdue"> · Overdue</b>}</small>
      </span>
      <select aria-label={`Status of ${t.title}`} value={t.status}
        onChange={e => { const status = e.target.value; save(w => ({ ...w, tasks: w.tasks.map(x => x.id === t.id ? { ...x, status } : x) })) }}>
        {STATUSES.map(s => <option key={s}>{s}</option>)}
      </select>
      <button type="button" className="delete-button"
        onClick={() => { if (save(w => ({ ...w, tasks: w.tasks.filter(x => x.id !== t.id) }))) setRemoved(t) }}>Delete</button>
    </div>
  )
  const sorted = [...work.tasks].sort((a, b) => a.due.localeCompare(b.due))
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - ((d.getDay() + 1) % 7) + week * 7 + i) // week starts Saturday
    return d
  })

  return <>
    {error && <p className="error-banner" role="alert">{error}</p>}
    <form className="toolbar" onSubmit={add}>
      <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Task title" aria-label="Task title" />
      <select aria-label="Type" value={kind} onChange={e => setKind(e.target.value)}>{KINDS.map(k => <option key={k}>{k}</option>)}</select>
      <input type="date" aria-label="Due date" value={due} onChange={e => setDue(e.target.value)} />
      <select aria-label="Priority" value={priority} onChange={e => setPriority(e.target.value)}>
        {['Low', 'Normal', 'High'].map(p => <option key={p}>{p}</option>)}
      </select>
      <select aria-label="Subject" value={subjectId} onChange={e => setSubjectId(Number(e.target.value))}>
        <option value={0}>No subject</option>{subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
      </select>
      <button className="import-button">Add task</button>
    </form>
    <div className="tabs">{['List', 'Board', 'Week', 'Month'].map(v => <button type="button" key={v} aria-pressed={view === v} onClick={() => setView(v)}>{v}</button>)}</div>
    {removed && <p>Deleted “{removed.title}”. <button type="button" className="small-button"
      onClick={() => { if (save(w => ({ ...w, tasks: [...w.tasks, removed] }))) setRemoved(null) }}>Undo</button></p>}
    {view === 'Board' && <div className="board">{STATUSES.map(st => <section key={st}>
      <h2>{st} ({sorted.filter(t => t.status === st).length})</h2>
      <div className="rows">{sorted.filter(t => t.status === st).map(item)}</div>
    </section>)}</div>}
    {view === 'Month' && (() => {
      const first = new Date(new Date().getFullYear(), new Date().getMonth() + month, 1)
      const lead = (first.getDay() + 1) % 7
      const length = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
      return <>
        <div className="toolbar">
          <button type="button" className="small-button" onClick={() => setMonth(month - 1)}>Previous month</button>
          <strong>{first.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</strong>
          <button type="button" className="small-button" onClick={() => setMonth(month + 1)}>Next month</button>
        </div>
        <div className="month">
          {['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map(n => <b key={n}>{n}</b>)}
          {Array.from({ length: lead }, (_, i) => <span key={`x${i}`} />)}
          {Array.from({ length }, (_, i) => {
            const date = day(new Date(first.getFullYear(), first.getMonth(), i + 1))
            const tasks = sorted.filter(t => t.due === date)
            return <button type="button" key={date} className={date === today ? 'today' : ''}
              aria-label={`${date}, ${tasks.length} tasks. Use as due date`} onClick={() => setDue(date)}>
              {i + 1}{tasks.map(t => <small key={t.id} className={t.status === 'Completed' ? 'completed' : ''}>{t.title}</small>)}
            </button>
          })}
        </div>
        <p className="sources">Tap a day to use it as the due date in the form above.</p>
      </>
    })()}
    {view === 'Board' || view === 'Month' ? null : view === 'List' ? (sorted.length ? <div className="rows">{sorted.map(item)}</div> : <p className="empty-state">No tasks yet. Add one above.</p>) : <>
      <div className="toolbar">
        <button type="button" className="small-button" onClick={() => setWeek(week - 1)}>Previous week</button>
        <button type="button" className="small-button" onClick={() => setWeek(0)}>This week</button>
        <button type="button" className="small-button" onClick={() => setWeek(week + 1)}>Next week</button>
      </div>
      {days.map(d => <section className="section" key={day(d)}>
        <h2>{d.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short' })}{day(d) === today ? ' (today)' : ''}</h2>
        {sorted.some(t => t.due === day(d)) ? <div className="rows">{sorted.filter(t => t.due === day(d)).map(item)}</div>
          : <p className="sources">Nothing planned.</p>}
      </section>)}
    </>}
  </>
}
