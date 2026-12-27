import { useState, type FormEvent } from 'react'
import ChapterDetails from './ChapterDetails'
import { InlineName, MoveButtons } from './controls'
import { DIMENSIONS, toProgress, type Chapter, type Subject } from './storage'
import { move } from './workspace'

const FILTERS: [string, (c: Chapter) => boolean][] = [
  ['Not started', c => c.progress.coverage === 0],
  ['Partly covered', c => c.progress.coverage === 1],
  ['Fully covered', c => c.progress.coverage === 2],
  ['Not revised', c => c.progress.revision === 0],
  ['Low confidence', c => !!c.confidence && c.confidence <= 2],
  ['Not assessed', c => c.progress.mastery === 0],
  ['Developing', c => c.progress.mastery === 1],
  ['Completed', c => c.completed],
  ['Incomplete', c => !c.completed],
]

export default function SubjectView({ subject, onChange, onDelete }: {
  subject: Subject
  onChange: (change: (current: Subject) => Subject) => void
  onDelete: (chapterId: number, topicId?: number) => void
}) {
  const [name, setName] = useState('')
  const [query, setQuery] = useState('')
  const [active, setActive] = useState<string[]>([])
  const setChapters = (change: (list: Chapter[]) => Chapter[]) =>
    onChange(s => ({ ...s, chapters: change(s.chapters) }))
  const update = (id: number, change: (c: Chapter) => Chapter) =>
    setChapters(list => list.map(c => c.id === id ? change(c) : c))
  const shown = subject.chapters.filter(c =>
    c.name.toLowerCase().includes(query.trim().toLowerCase())
    && FILTERS.every(([label, test]) => !active.includes(label) || test(c)))

  function add(e: FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    const chapter = { id: Date.now(), name: name.trim(), completed: false, progress: toProgress() }
    setChapters(list => [...list, chapter])
    setName('')
  }

  return (
    <section className="panel">
      <h2>{subject.name}</h2>
      <form className="task-form" onSubmit={add}>
        <input value={name} onChange={e => setName(e.target.value)} placeholder="New chapter name..." aria-label="Chapter name" />
        <button type="submit">Add chapter</button>
      </form>
      <input className="search" type="search" placeholder="Search chapters..." aria-label="Search chapters"
        value={query} onChange={e => setQuery(e.target.value)} />
      <div className="chips">
        {FILTERS.map(([label]) => (
          <button key={label} type="button" aria-pressed={active.includes(label)}
            onClick={() => setActive(list => list.includes(label) ? list.filter(x => x !== label) : [...list, label])}>
            {label}
          </button>
        ))}
      </div>
      <p className="sources">Showing {shown.length} of {subject.chapters.length} chapters. Selected filters must all match.</p>
      {shown.map(chapter => {
        const index = subject.chapters.indexOf(chapter)
        return (
          <details className="chapter-card" key={chapter.id}>
            <summary>
              <span className={chapter.completed ? 'completed' : ''}>{chapter.name}</span>
              <small>{DIMENSIONS[0].levels[chapter.progress.coverage]}</small>
            </summary>
            <div className="chapter-actions">
              <label>
                <input type="checkbox" checked={chapter.completed}
                  onChange={() => update(chapter.id, c => ({ ...c, completed: !c.completed }))} /> Mark complete
              </label>
              <MoveButtons index={index} count={subject.chapters.length}
                onMove={step => setChapters(list => move(list, index, step))} />
              <InlineName name={chapter.name} onSave={next => update(chapter.id, c => ({ ...c, name: next }))} />
              <button type="button" className="delete-button" onClick={() => onDelete(chapter.id)}>Delete</button>
            </div>
            <div className="progress-grid">
              {DIMENSIONS.map(({ key, label, levels }) => (
                <label key={key}>
                  {label}
                  <select value={chapter.progress[key]} onChange={e => {
                    const value = Number(e.target.value)
                    update(chapter.id, c => ({ ...c, progress: { ...c.progress, [key]: value } }))
                  }}>
                    {levels.map((level, i) => <option key={level} value={i}>{level}</option>)}
                  </select>
                  <meter min={0} max={levels.length - 1} value={chapter.progress[key]} aria-hidden="true" />
                </label>
              ))}
            </div>
            <ChapterDetails chapter={chapter} onChange={change => update(chapter.id, change)}
              onDeleteTopic={topicId => onDelete(chapter.id, topicId)} />
          </details>
        )
      })}
    </section>
  )
}
