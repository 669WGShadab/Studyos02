import { Today } from './Planner'
import { Bars } from './summary'
import type { Subject } from './storage'

export default function Dashboard({ subjects, onOpen, onSubjects }: {
  subjects: Subject[]; onOpen: (id: number) => void; onSubjects: () => void
}) {
  const all = subjects.flatMap(s => s.chapters.map(c => ({ ...c, subject: s })))
  const stats: [string, number][] = [
    ['Subjects', subjects.length], ['Chapters', all.length],
    ['Marked complete', all.filter(c => c.completed).length], ['Fully covered', all.filter(c => c.progress.coverage === 2).length],
  ]
  const lists: [string, string, typeof all][] = [
    ['Continue learning', 'Partly covered chapters appear here.', all.filter(c => c.progress.coverage === 1)],
    ['Ready for first revision', 'Fully covered chapters you have not revised appear here.',
      all.filter(c => c.progress.coverage === 2 && c.progress.revision === 0)],
    ['Low confidence', 'Chapters you rate 1 or 2 for confidence appear here.', all.filter(c => !!c.confidence && c.confidence <= 2)],
  ]
  return <>
    <p className="sources">{new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
    <Today />
    <div className="stats">
      {stats.map(([label, value]) => <div className="stat-card" key={label}><span>{label}</span><strong>{value}</strong></div>)}
    </div>
    {subjects.length === 0 ? (
      <div className="panel"><p>Start by adding your subjects.</p>
        <button type="button" className="import-button" onClick={onSubjects}>Add subjects</button></div>
    ) : <>
      <div className="cards section">
        {lists.map(([title, empty, items]) => (
          <section className="panel" key={title}>
            <h2>{title} ({items.length})</h2>
            {items.length === 0 && <p className="sources">{empty}</p>}
            {items.slice(0, 5).map(c => (
              <button type="button" className="row" style={{ gridTemplateColumns: '1fr', padding: '8px 0' }}
                key={`${c.subject.id}-${c.id}`} onClick={() => onOpen(c.subject.id)}>
                <span>{c.name}<small className="bar"> in {c.subject.name}</small></span>
              </button>
            ))}
          </section>
        ))}
      </div>
      <section className="section">
        <h2>Subject progress</h2>
        <div className="rows">
          {subjects.map(s => (
            <button type="button" className="row" key={s.id} onClick={() => onOpen(s.id)}>
              <strong>{s.name}</strong><Bars chapters={s.chapters} only={['coverage', 'learning', 'mastery']} />
            </button>
          ))}
        </div>
      </section>
    </>}
  </>
}
