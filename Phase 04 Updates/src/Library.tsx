import { useState, type FormEvent } from 'react'
import { day, useWork, type Item } from './work'
import type { Subject } from './storage'

export const PAGES = {
  Flashcards: { type: 'card', title: 'Front', body: 'Back', date: '', num: '', total: '' },
  Notes: { type: 'note', title: 'Note title', body: 'Write your note. Add #tags to search by them.', date: '', num: '', total: '' },
  'Question bank': { type: 'question', title: 'Question', body: 'Correct answer and explanation', date: '', num: '', total: '' },
  Resources: { type: 'resource', title: 'Book, video or course name', body: 'Link, author or notes', date: '', num: 'Pages or lessons done', total: 'Total' },
  Exams: { type: 'exam', title: 'Exam name', body: 'Weak chapters and notes', date: 'Exam date', num: 'Marks', total: 'Out of' },
  Goals: { type: 'goal', title: 'Goal', body: 'Details', date: 'Target date', num: 'Progress', total: 'Target' },
}
const RATINGS = ['Again', 'Difficult', 'Good', 'Easy']
const later = (days: number) => { const d = new Date(); d.setDate(d.getDate() + days); return day(d) }
const nextGap = (rating: number, gap = 0) => [0, 1, Math.max(3, gap * 2), Math.max(7, gap * 3)][rating]

export default function Library({ page, subjects }: { page: keyof typeof PAGES; subjects: Subject[] }) {
  const config = PAGES[page]
  const { work, error, save } = useWork()
  const blank = { id: 0, type: config.type, title: '', body: '' } as Item
  const [draft, setDraft] = useState<Item>(blank)
  const [query, setQuery] = useState('')
  const [subjectId, setSubjectId] = useState(0)
  const [wrongOnly, setWrongOnly] = useState(false)
  const [queue, setQueue] = useState<number[]>([])
  const [shown, setShown] = useState(false)
  const all = (work.items ?? []).filter(i => i.type === config.type)
  const list = all.filter(i => `${i.title} ${i.body}`.toLowerCase().includes(query.trim().toLowerCase())
    && (!subjectId || i.subjectId === subjectId) && (!wrongOnly || i.wrong))
  const review = config.type === 'card' || config.type === 'question'
  const due = list.filter(i => !i.date || i.date <= day())
  const current = all.find(i => i.id === queue[0])
  const change = (next: (items: Item[]) => Item[]) => save(w => ({ ...w, items: next(w.items ?? []) }))

  function submit(e: FormEvent) {
    e.preventDefault()
    if (!draft.title.trim()) return
    const item = { ...draft, title: draft.title.trim(), id: draft.id || Date.now() }
    if (change(items => draft.id ? items.map(i => i.id === item.id ? item : i) : [item, ...items])) setDraft(blank)
  }
  function answer(update: Partial<Item>, again: boolean) {
    if (!change(items => items.map(i => i.id === queue[0] ? { ...i, ...update } : i))) return
    setQueue(([first, ...rest]) => again ? [...rest, first] : rest)
    setShown(false)
  }
  const number = (key: 'num' | 'total') => config[key] && (
    <input type="number" min={0} aria-label={config[key]} placeholder={config[key]} value={draft[key] ?? ''}
      onChange={e => setDraft({ ...draft, [key]: e.target.value === '' ? undefined : Number(e.target.value) })} />
  )

  if (current) return (
    <div className="panel focus">
      <p className="sources">{queue.length} left</p>
      <h2>{current.title}</h2>
      {error && <p className="error-banner">{error}</p>}
      {!shown ? <button type="button" className="import-button" onClick={() => setShown(true)}>Show answer</button> : <>
        <p className="note">{current.body || 'No answer written.'}</p>
        <div className="toolbar">
          {config.type === 'card' ? RATINGS.map((label, r) => {
            const gap = nextGap(r, current.gap)
            return <button type="button" className="small-button" key={label} onClick={() => answer({ gap, date: later(gap) }, r === 0)}>
              {label} ({gap ? `${gap}d` : 'now'})</button>
          }) : <>
            <button type="button" className="small-button" onClick={() => answer({ wrong: false, date: later(3) }, false)}>I got it right</button>
            <button type="button" className="small-button" onClick={() => answer({ wrong: true, date: later(1) }, false)}>I got it wrong</button>
          </>}
        </div>
      </>}
      <button type="button" className="delete-button" onClick={() => { setQueue([]); setShown(false) }}>End review</button>
    </div>
  )

  return <>
    {error && <p className="error-banner" role="alert">{error}</p>}
    <form className="panel section toolbar" onSubmit={submit}>
      <input required value={draft.title} onChange={e => setDraft({ ...draft, title: e.target.value })} placeholder={config.title} aria-label={config.title} />
      <select aria-label="Subject" value={draft.subjectId ?? 0} onChange={e => setDraft({ ...draft, subjectId: Number(e.target.value) || undefined })}>
        <option value={0}>No subject</option>{subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
      </select>
      {config.date && <input type="date" aria-label={config.date} value={draft.date ?? ''} onChange={e => setDraft({ ...draft, date: e.target.value })} />}
      {number('num')}{number('total')}
      <textarea rows={config.type === 'note' ? 8 : 3} placeholder={config.body} aria-label={config.body} value={draft.body}
        onChange={e => setDraft({ ...draft, body: e.target.value })} style={{ width: '100%' }} />
      {config.type === 'question' && <textarea rows={3} style={{ width: '100%' }} aria-label="Wrong choices for quizzes"
        placeholder="For quizzes: wrong choices, one per line (keep the answer above short)" value={draft.choices ?? ''}
        onChange={e => setDraft({ ...draft, choices: e.target.value })} />}
      <button className="import-button">{draft.id ? 'Save changes' : 'Add'}</button>
      {!!draft.id && <button type="button" className="small-button" onClick={() => setDraft(blank)}>Cancel</button>}
    </form>
    <div className="toolbar">
      <input type="search" placeholder="Search" aria-label="Search" value={query} onChange={e => setQuery(e.target.value)} />
      <select aria-label="Filter by subject" value={subjectId} onChange={e => setSubjectId(Number(e.target.value))}>
        <option value={0}>All subjects</option>{subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
      </select>
      {config.type === 'question' && <label><input type="checkbox" checked={wrongOnly} onChange={e => setWrongOnly(e.target.checked)} /> Wrong answers only</label>}
      {review && <>
        <button type="button" className="import-button" disabled={!due.length} onClick={() => setQueue(due.map(i => i.id))}>Review due ({due.length})</button>
        <button type="button" className="small-button" disabled={!list.length} onClick={() => setQueue(list.map(i => i.id))}>Practise all</button>
      </>}
    </div>
    {list.length === 0 && <p className="empty-state">{all.length ? 'Nothing matches these filters.' : 'Nothing here yet. Add your first one above.'}</p>}
    {list.map(i => (
      <article className="panel section" key={i.id}>
        <h2>{i.title}</h2>
        <p className="sources">{[subjects.find(s => s.id === i.subjectId)?.name, i.date && `${review ? 'Next review' : config.date}: ${i.date}`,
          i.num !== undefined && `${i.num}${i.total ? ` of ${i.total} (${Math.round(i.num / i.total * 100)}%)` : ''}`,
          i.wrong && 'Answered wrong last time'].filter(Boolean).join(' · ')}</p>
        {!review && <p className="note">{i.body}</p>}
        <div className="chapter-actions">
          <button type="button" className="small-button" onClick={() => { setDraft(i); window.scrollTo(0, 0) }}>Edit</button>
          <button type="button" className="delete-button" onClick={() => {
            if (window.confirm(`Delete “${i.title}”?`)) { change(items => items.filter(x => x.id !== i.id)); if (draft.id === i.id) setDraft(blank) }
          }}>Delete</button>
        </div>
      </article>
    ))}
  </>
}
