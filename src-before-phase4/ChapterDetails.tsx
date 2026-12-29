import { useState, type FormEvent } from 'react'
import type { Chapter } from './App'
import { InlineName, MoveButtons } from './controls'
import { TOPIC_LEVELS, move, type Topic } from './workspace'

export default function ChapterDetails({ chapter, onChange, onDeleteTopic }: {
  chapter: Chapter; onChange: (change: (current: Chapter) => Chapter) => void
  onDeleteTopic: (topicId: number) => void
}) {
  const [name, setName] = useState('')
  const topics = chapter.topics ?? []
  const setTopics = (change: (list: Topic[]) => Topic[]) =>
    onChange(c => ({ ...c, topics: change(c.topics ?? []) }))

  function add(e: FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    const topic = { id: Date.now(), name: name.trim(), status: 0 }
    setTopics(list => [...list, topic])
    setName('')
  }

  return (
    <details className="chapter-details">
      <summary>Topics ({topics.length}), ratings and notes</summary>
      {topics.map((topic, index) => (
        <div className="topic-row" key={topic.id}>
          <span>{topic.name}</span>
          <select
            aria-label={`Progress for ${topic.name}`} value={topic.status}
            onChange={e => {
              const status = Number(e.target.value)
              setTopics(list => list.map(t => t.id === topic.id ? { ...t, status } : t))
            }}
          >
            {TOPIC_LEVELS.map((level, i) => <option key={level} value={i}>{level}</option>)}
          </select>
          <MoveButtons index={index} count={topics.length} onMove={step => setTopics(list => move(list, index, step))} />
          <InlineName name={topic.name}
            onSave={next => setTopics(list => list.map(t => t.id === topic.id ? { ...t, name: next } : t))} />
          <button type="button" className="delete-button" onClick={() => onDeleteTopic(topic.id)}>Delete</button>
        </div>
      ))}
      <form className="task-form" onSubmit={add}>
        <input value={name} onChange={e => setName(e.target.value)} placeholder="Add a topic..." aria-label="Topic name" />
        <button type="submit">Add topic</button>
      </form>
      <div className="ratings">
        {(['difficulty', 'confidence'] as const).map(key => (
          <label key={key}>
            {key === 'difficulty' ? 'Difficulty' : 'Confidence'}
            <select value={chapter[key] ?? 0} onChange={e => {
              const value = Number(e.target.value)
              onChange(c => ({ ...c, [key]: value }))
            }}>
              <option value={0}>Not rated</option>
              {[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n} of 5</option>)}
            </select>
          </label>
        ))}
      </div>
      <textarea
        rows={3} aria-label="Chapter notes" placeholder="Chapter notes..." value={chapter.notes ?? ''}
        onChange={e => { const notes = e.target.value; onChange(c => ({ ...c, notes })) }}
      />
    </details>
  )
}
