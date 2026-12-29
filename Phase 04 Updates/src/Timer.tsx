import { useEffect, useState } from 'react'
import { useWork, type Session } from './work'
import type { Subject } from './storage'

const IDLE = { saved: 0, since: 0, subjectId: 0, chapterId: 0, activity: 'Reading', notes: '' }
const KEY = 'studyos-timer'
const clock = (s: number) => [s / 3600, (s / 60) % 60, s % 60].map(n => String(Math.floor(n)).padStart(2, '0')).join(':')

export default function Timer({ subjects }: { subjects: Subject[] }) {
  const { work, error, save } = useWork()
  const [timer, setTimer] = useState<typeof IDLE>(() => {
    try { return { ...IDLE, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') } } catch { return IDLE }
  })
  const [focus, setFocus] = useState(false)
  useEffect(() => {
    const exit = (e: KeyboardEvent) => { if (e.key === 'Escape') setFocus(false) }
    window.addEventListener('keydown', exit)
    return () => window.removeEventListener('keydown', exit)
  }, [])
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => { const t = window.setInterval(() => setNow(Date.now()), 500); return () => window.clearInterval(t) }, [])
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(timer)) } catch { /* timer lasts for this page only */ } }, [timer])
  const seconds = Math.floor((timer.saved + (timer.since ? Math.max(0, now - timer.since) : 0)) / 1000)
  const subject = subjects.find(s => s.id === timer.subjectId)
  const set = (change: Partial<typeof IDLE>) => setTimer(t => ({ ...t, ...change }))

  function toggle() {
    const at = Date.now()
    setNow(at)
    set(timer.since ? { saved: timer.saved + at - timer.since, since: 0 } : { since: at })
  }
  function finish() {
    const session: Session = { id: Date.now(), seconds, endedAt: new Date().toISOString(), activity: timer.activity, notes: timer.notes.trim(),
      subjectId: timer.subjectId || undefined, chapterId: timer.chapterId || undefined }
    if (save(w => ({ ...w, sessions: [session, ...w.sessions] }))) set({ saved: 0, since: 0, notes: '' })
  }

  return <>
    {error && <p className="error-banner" role="alert">{error}</p>}
    <div className={focus ? 'panel focus fullscreen' : 'panel section focus'}>
      <button type="button" className="small-button" onClick={() => setFocus(!focus)}>{focus ? 'Exit focus mode' : 'Focus mode'}</button>
      <p className="clock" role="timer">{clock(seconds)}</p>
      <div className="toolbar">
        <button type="button" className="import-button" onClick={toggle}>{timer.since ? 'Pause' : seconds ? 'Resume' : 'Start'}</button>
        <button type="button" className="small-button" disabled={!seconds} onClick={finish}>Finish and save</button>
        <button type="button" className="delete-button" disabled={!seconds}
          onClick={() => { if (window.confirm('Discard this session?')) set({ saved: 0, since: 0 }) }}>Discard</button>
      </div>
      <div className="toolbar">
        <select aria-label="Subject" value={timer.subjectId} onChange={e => set({ subjectId: Number(e.target.value), chapterId: 0 })}>
          <option value={0}>No subject</option>{subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <select aria-label="Chapter" value={timer.chapterId} disabled={!subject} onChange={e => set({ chapterId: Number(e.target.value) })}>
          <option value={0}>No chapter</option>{subject?.chapters.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select aria-label="Activity" value={timer.activity} onChange={e => set({ activity: e.target.value })}>
          {['Reading', 'Class', 'Practice', 'Revision', 'Notes'].map(a => <option key={a}>{a}</option>)}
        </select>
      </div>
      <textarea rows={3} aria-label="Session notes" placeholder="Session notes" value={timer.notes} onChange={e => set({ notes: e.target.value })} />
    </div>
    <h2>Session history</h2>
    {work.sessions.length === 0 ? <p className="empty-state">No sessions yet. Start the timer to record one.</p> : <div className="rows">
      {work.sessions.map(s => {
        const sub = subjects.find(x => x.id === s.subjectId)
        return <div className="task-row" key={s.id}>
          <span><strong>{clock(s.seconds)} · {s.activity}</strong>
            <small>{[sub?.name, sub?.chapters.find(c => c.id === s.chapterId)?.name, new Date(s.endedAt).toLocaleString(), s.notes].filter(Boolean).join(' · ')}</small></span>
          <button type="button" className="delete-button" onClick={() => {
            if (window.confirm('Delete this session?')) save(w => ({ ...w, sessions: w.sessions.filter(x => x.id !== s.id) }))
          }}>Delete</button>
        </div>
      })}
    </div>}
  </>
}
