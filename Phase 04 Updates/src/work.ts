import { useEffect, useState } from 'react'

export type Task = { id: number; title: string; kind: string; due: string; priority: string; status: string; subjectId?: number }
export type Session = { id: number; seconds: number; endedAt: string; activity: string; notes: string; subjectId?: number; chapterId?: number }
export type Item = { id: number; type: string; title: string; body: string; subjectId?: number; date?: string
  num?: number; total?: number; gap?: number; wrong?: boolean; choices?: string }
export type Work = { tasks: Task[]; sessions: Session[]; items?: Item[] }

export const WORK_KEY = 'studyos-work'
export const STATUSES = ['Pending', 'In progress', 'Completed']
export const day = (d = new Date()) => d.toLocaleDateString('en-CA')

const has = (o: unknown, text: string[], nums: string[]) => {
  const r = o as Record<string, unknown> | null
  return !!r && typeof r === 'object' && text.every(k => typeof r[k] === 'string') && nums.every(k => Number.isFinite(r[k]))
}
export function isWork(v: unknown): v is Work {
  const w = v as Work | null
  return !!w && Array.isArray(w.tasks) && Array.isArray(w.sessions)
    && (w.items === undefined || (Array.isArray(w.items) && w.items.every(i => has(i, ['type', 'title', 'body'], ['id']))))
    && w.tasks.every(t => has(t, ['title', 'kind', 'due', 'priority', 'status'], ['id']))
    && w.sessions.every(s => has(s, ['endedAt', 'activity', 'notes'], ['id', 'seconds']))
}
export function loadWork(): { work: Work; error: string } {
  const work: Work = { tasks: [], sessions: [] }
  try {
    const raw = localStorage.getItem(WORK_KEY)
    if (raw === null) return { work, error: '' }
    const data: unknown = JSON.parse(raw)
    if (isWork(data)) return { work: data, error: '' }
  } catch { /* reported below */ }
  return { work, error: 'Saved planner and session data could not be read. It has not been changed.' }
}
export function useWork() {
  const [state, setState] = useState(loadWork)
  // Keeps every open view up to date, for example after a quick-add.
  useEffect(() => {
    const refresh = () => setState(loadWork())
    window.addEventListener('studyos-work', refresh)
    return () => window.removeEventListener('studyos-work', refresh)
  }, [])
  // Returns true only when the change was really saved.
  function save(change: (w: Work) => Work) {
    const current = loadWork()
    if (current.error) { setState(current); return false }
    const work = change(current.work)
    try { localStorage.setItem(WORK_KEY, JSON.stringify(work)) }
    catch { setState({ work: current.work, error: 'Save failed. Browser storage may be full or blocked.' }); return false }
    setState({ work, error: '' })
    window.dispatchEvent(new Event('studyos-work'))
    return true
  }
  return { ...state, save }
}
