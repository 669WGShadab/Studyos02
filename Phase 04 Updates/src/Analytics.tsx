import { day, loadWork } from './work'
import { Bars } from './summary'
import type { Subject } from './storage'

export default function Analytics({ subjects }: { subjects: Subject[] }) {
  const { work, error } = loadWork()
  const minutes = (list: typeof work.sessions) => Math.round(list.reduce((n, s) => n + s.seconds, 0) / 60)
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - 6 + i)
    return { label: d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric' }),
      value: minutes(work.sessions.filter(s => day(new Date(s.endedAt)) === day(d))) }
  })
  const max = Math.max(1, ...week.map(d => d.value))
  return <>
    {error && <p className="error-banner">{error}</p>}
    <p className="panel section">{minutes(work.sessions)} minutes studied in {work.sessions.length} sessions.{' '}
      {work.tasks.filter(t => t.status === 'Completed').length} of {work.tasks.length} tasks completed.</p>
    <section className="panel section"><h2>Last 7 days (minutes)</h2>
      {week.map(d => <span className="bar" key={d.label}>{d.label}: {d.value} min<progress max={max} value={d.value} /></span>)}
    </section>
    <section className="section"><h2>By subject</h2>
      {subjects.length === 0 && <p className="empty-state">Add a subject to see its progress.</p>}
      {subjects.map(s => <div className="panel section" key={s.id}>
        <h2>{s.name}: {minutes(work.sessions.filter(x => x.subjectId === s.id))} min</h2><Bars chapters={s.chapters} />
      </div>)}
    </section>
  </>
}
