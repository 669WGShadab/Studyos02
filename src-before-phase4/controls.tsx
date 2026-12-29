import { useState } from 'react'

export function InlineName({ name, onSave }: { name: string; onSave: (name: string) => void }) {
  const [draft, setDraft] = useState<string | null>(null)
  if (draft === null) return <button type="button" className="small-button" onClick={() => setDraft(name)}>Rename</button>
  return (
    <form className="inline-edit" onSubmit={e => {
      e.preventDefault()
      if (draft.trim()) { onSave(draft.trim()); setDraft(null) }
    }}>
      <input autoFocus aria-label={`New name for ${name}`} value={draft} onChange={e => setDraft(e.target.value)}
        onKeyDown={e => { if (e.key === 'Escape') setDraft(null) }} />
      <button className="small-button">Save</button>
      <button type="button" className="small-button" onClick={() => setDraft(null)}>Cancel</button>
    </form>
  )
}

export function MoveButtons({ index, count, onMove }: { index: number; count: number; onMove: (step: -1 | 1) => void }) {
  return <>
    <button type="button" className="small-button" aria-label="Move up" disabled={index === 0} onClick={() => onMove(-1)}>↑</button>
    <button type="button" className="small-button" aria-label="Move down" disabled={index === count - 1} onClick={() => onMove(1)}>↓</button>
  </>
}
