import { useRef, useState, type FormEvent } from 'react'
import { day, useWork } from '../work'

export default function QuickAdd() {
  const dialog = useRef<HTMLDialogElement>(null)
  const { error, save } = useWork()
  const [type, setType] = useState('task')
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [message, setMessage] = useState('')

  function add(e: FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    const id = Date.now()
    const ok = save(w => type === 'task'
      ? { ...w, tasks: [...w.tasks, { id, title: title.trim(), kind: 'Assignment', due: day(), priority: 'Normal', status: 'Pending' }] }
      : { ...w, items: [{ id, type, title: title.trim(), body }, ...(w.items ?? [])] })
    if (ok) { setMessage(`Added “${title.trim()}”.`); setTitle(''); setBody('') }
  }

  return <>
    <button type="button" className="small-button" onClick={() => { setMessage(''); dialog.current?.showModal() }}>+ Add</button>
    <dialog ref={dialog} aria-label="Quick add">
      <form onSubmit={add}>
        <select aria-label="What to add" value={type} onChange={e => setType(e.target.value)}>
          <option value="task">Task due today</option><option value="note">Note</option><option value="card">Flashcard</option>
        </select>
        <input required autoFocus value={title} onChange={e => setTitle(e.target.value)} aria-label="Title" placeholder={type === 'card' ? 'Front' : 'Title'} />
        {type !== 'task' && <textarea rows={4} value={body} onChange={e => setBody(e.target.value)} aria-label="Details" placeholder={type === 'card' ? 'Back' : 'Note'} />}
        <p role="status">{error || message}</p>
        <div className="toolbar">
          <button className="import-button">Add</button>
          <button type="button" className="small-button" onClick={() => dialog.current?.close()}>Close</button>
        </div>
      </form>
    </dialog>
  </>
}
