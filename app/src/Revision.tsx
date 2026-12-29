import { day, loadWork } from './work'
import { DIMENSIONS, type Subject } from './storage'

export default function Revision({ subjects, onNavigate, onRevised }: {
  subjects: Subject[]; onNavigate: (page: string) => void; onRevised: (subjectId: number, chapterId: number) => void
}) {
  const items = loadWork().work.items ?? []
  const due = (type: string) => items.filter(i => i.type === type && (!i.date || i.date <= day())).length
  const chapters = subjects.flatMap(s => s.chapters.filter(c => c.progress.coverage === 2 && c.progress.revision < 3)
    .map(c => ({ ...c, subject: s }))).sort((a, b) => a.progress.revision - b.progress.revision)
  return <>
    <div className="toolbar section">
      <button type="button" className="import-button" onClick={() => onNavigate('Flashcards')}>Flashcards due: {due('card')}</button>
      <button type="button" className="import-button" onClick={() => onNavigate('Question bank')}>Questions due: {due('question')}</button>
    </div>
    <h2>Chapters to revise</h2>
    {chapters.length === 0 ? <p className="empty-state">Nothing to revise. Chapters appear here once you mark them fully covered.</p>
      : <div className="rows">{chapters.map(c => (
        <div className="task-row" key={`${c.subject.id}-${c.id}`}>
          <span><strong>{c.name}</strong><small>{c.subject.name} · {DIMENSIONS[3].levels[c.progress.revision]}</small></span>
          <button type="button" className="small-button" onClick={() => onRevised(c.subject.id, c.id)}>Mark revised</button>
        </div>
      ))}</div>}
  </>
}
