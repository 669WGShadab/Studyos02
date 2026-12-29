import { useState, type FormEvent } from 'react'
import CataloguePanel from './CataloguePanel'
import { CATALOGUE } from './catalogue/hsc'
import { InlineName, MoveButtons } from './controls'
import { Bars } from './summary'
import { move } from './workspace'
import type { Subject } from './storage'

export default function SubjectList({ subjects, setSubjects, onOpen, onRemove }: {
  subjects: Subject[]; setSubjects: (next: (list: Subject[]) => Subject[]) => void
  onOpen: (id: number) => void; onRemove: (id: number) => void
}) {
  const [name, setName] = useState('')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('manual')
  const [view, setView] = useState(() => { try { return localStorage.getItem('studyos-view') ?? 'grid' } catch { return 'grid' } })
  const q = query.trim().toLowerCase()
  const covered = (s: Subject) => s.chapters.filter(c => c.progress.coverage === 2).length / (s.chapters.length || 1)
  const shown = subjects.filter(s => [s.name, ...s.chapters.map(c => c.name)].some(n => n.toLowerCase().includes(q)))
  if (sort === 'name') shown.sort((a, b) => a.name.localeCompare(b.name))
  if (sort === 'coverage') shown.sort((a, b) => covered(a) - covered(b))

  function add(e: FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    const subject: Subject = { id: Date.now(), name: name.trim(), chapters: [] }
    setSubjects(list => [...list, subject])
    setName('')
  }
  function choose(next: string) {
    setView(next)
    try { localStorage.setItem('studyos-view', next) } catch { /* preference only */ }
  }

  return <>
    <CataloguePanel subjects={subjects} onImport={setSubjects} />
    <form className="task-form" onSubmit={add}>
      <input value={name} onChange={e => setName(e.target.value)} placeholder="New subject name" aria-label="Subject name" />
      <button type="submit">Add subject</button>
    </form>
    <div className="toolbar">
      <input type="search" placeholder="Filter by subject or chapter" aria-label="Filter subjects" value={query} onChange={e => setQuery(e.target.value)} />
      <select aria-label="Sort subjects" value={sort} onChange={e => setSort(e.target.value)}>
        <option value="manual">My order</option><option value="name">Name</option><option value="coverage">Least covered first</option>
      </select>
      <button type="button" className="small-button" onClick={() => choose(view === 'grid' ? 'list' : 'grid')}>
        {view === 'grid' ? 'List view' : 'Grid view'}
      </button>
    </div>
    {shown.length === 0 && <p className="empty-state">{subjects.length ? 'No subjects match. Clear the filter.' : 'No subjects yet. Add one above.'}</p>}
    <div className={view === 'list' ? 'cards list' : 'cards'}>
      {shown.map(s => {
        const info = CATALOGUE.find(c => c.id === s.catalogueId)
        const index = subjects.indexOf(s)
        return (
          <article className="panel subject-card" key={s.id}>
            <h2>{s.name}</h2>
            <p className="sources">
              {s.chapters.length} chapters, {s.chapters.filter(c => c.completed).length} completed
              {info?.code ? `. Code ${info.code}${info.codeSource === 'college websites' ? '' : ' (unofficial)'}` : ''}
              {info?.compulsory ? '. Compulsory' : ''}
            </p>
            <Bars chapters={s.chapters} only={['coverage', 'learning']} />
            <div className="chapter-actions">
              <button type="button" className="import-button" onClick={() => onOpen(s.id)}>Open</button>
              {sort === 'manual' && !q && <MoveButtons index={index} count={subjects.length} onMove={step => setSubjects(list => move(list, index, step))} />}
              <InlineName name={s.name} onSave={next => setSubjects(list => list.map(x => x.id === s.id ? { ...x, name: next } : x))} />
              <button type="button" className="delete-button" onClick={() => onRemove(s.id)}>Delete</button>
            </div>
          </article>
        )
      })}
    </div>
  </>
}
