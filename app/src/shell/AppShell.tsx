import { useEffect, useRef, useState, type ReactNode } from 'react'
import QuickAdd from './QuickAdd'
import { loadWork } from '../work'
import type { Subject } from '../storage'
import './tokens.css'
import './shell.css'

const NAV = [
  { group: 'Workspace', page: 'Dashboard', label: 'Dashboard', icon: 'M4 4h7v7H4zM13 4h7v4h-7zM13 11h7v9h-7zM4 14h7v6H4z' },
  { group: '', page: 'Subjects', label: 'My subjects', icon: 'M5 4h14v16H5zM9 4v16' },
  { group: '', page: 'Planner', label: 'Planner', icon: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5' },
  { group: '', page: 'Study timer', label: 'Study timer', icon: 'M12 5a8 8 0 100 16 8 8 0 000-16zM12 9v4l3 2M9 2h6' },
  { group: 'Learning', page: 'Revision', label: 'Revision', icon: 'M4 12a8 8 0 1014-5M18 3v4h-4' },
  { group: '', page: 'Flashcards', label: 'Flashcards', icon: 'M4 7h12v12H4zM8 4h12v12' },
  { group: '', page: 'Notes', label: 'Notes', icon: 'M6 3h9l4 4v14H6zM9 12h7M9 16h7' },
  { group: '', page: 'Question bank', label: 'Question bank', icon: 'M9 9a3 3 0 115 2c-2 1-2 2-2 3M12 18h.01' },
  { group: '', page: 'Quiz', label: 'Quiz', icon: 'M5 4h14v16H5zM8 9h1M12 9h4M8 15h1M12 15h4' },
  { group: '', page: 'Resources', label: 'Resources', icon: 'M4 5h6l2 2 2-2h6v14h-6l-2 2-2-2H4z' },
  { group: '', page: 'Exams', label: 'Exams', icon: 'M6 4h12v16H6zM9 12l2 2 4-4' },
  { group: 'Insights', page: 'Goals', label: 'Goals', icon: 'M12 4a8 8 0 100 16 8 8 0 000-16zM12 9a3 3 0 100 6 3 3 0 000-6z' },
  { group: '', page: 'Analytics', label: 'Analytics', icon: 'M5 20V10M12 20V4M19 20v-7' },
  { group: 'System', page: 'Settings', label: 'Settings', icon: 'M4 7h10M18 7h2M4 17h4M12 17h8M16 5v4M10 15v4' },
  { group: '', page: 'Backup & Restore', label: 'Backup & Restore', icon: 'M12 3v12M7 10l5 5 5-5M4 20h16' },
]

export default function AppShell({ page, detail, status, subjects, theme, onTheme, onNavigate, onOpen, children }: {
  page: string; detail?: string; status: string; subjects: Subject[]; theme: string; children: ReactNode
  onTheme: () => void; onNavigate: (page: string) => void; onOpen: (subjectId: number) => void
}) {
  const [collapsed, setCollapsed] = useState(() => {
    try { return localStorage.getItem('studyos-sidebar') === 'collapsed' } catch { return false }
  })
  const [drawer, setDrawer] = useState(false)
  const [query, setQuery] = useState('')
  const search = useRef<HTMLInputElement>(null)
  const label = NAV.find(n => n.page === page)?.label ?? page

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') { setDrawer(false); setQuery('') }
      const typing = e.target instanceof HTMLElement && e.target.matches('input, textarea, select')
      if (e.key === '/' && !typing) { e.preventDefault(); search.current?.focus() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  function collapse() {
    setCollapsed(!collapsed)
    try { localStorage.setItem('studyos-sidebar', collapsed ? 'open' : 'collapsed') } catch { /* preference only */ }
  }

  const q = query.trim().toLowerCase()
  const PAGE_OF: Record<string, string> = { card: 'Flashcards', note: 'Notes', question: 'Question bank', resource: 'Resources', exam: 'Exams', goal: 'Goals' }
  const saved = q ? loadWork().work : { tasks: [], items: [] }
  const extra = [
    ...(saved.items ?? []).map(i => ({ key: `i${i.id}`, id: 0, name: i.title, kind: PAGE_OF[i.type], text: `${i.title} ${i.body}`, page: PAGE_OF[i.type] })),
    ...saved.tasks.map(t => ({ key: `k${t.id}`, id: 0, name: t.title, kind: 'Planner', text: t.title, page: 'Planner' })),
  ].filter(h => h.page && h.text.toLowerCase().includes(q))
  const found = !q ? [] : subjects.flatMap(s => [
    { key: `s${s.id}`, id: s.id, name: s.name, kind: 'Subject' },
    ...s.chapters.flatMap(c => [
      { key: `c${s.id}-${c.id}`, id: s.id, name: c.name, kind: `Chapter in ${s.name}` },
      ...(c.topics ?? []).map(t => ({ key: `t${s.id}-${c.id}-${t.id}`, id: s.id, name: t.name, kind: `Topic in ${s.name}` })),
    ]),
  ]).filter(h => h.name.toLowerCase().includes(q))
  const hits = [...found.map(h => ({ ...h, page: '' })), ...extra].slice(0, 15)

  return (
    <div className={`app${collapsed ? ' collapsed' : ''}${drawer ? ' drawer' : ''}`}>
      <aside className="sidebar">
        <div className="brand"><b>S</b><span className="label">StudyOS</span></div>
        <nav aria-label="Main" style={{ display: 'contents' }}>
          {NAV.map(n => (
            <div key={n.page} style={{ display: 'contents' }}>
              {n.group && <p className="nav-group">{n.group}</p>}
              <button type="button" className={page === n.page ? 'nav-item active' : 'nav-item'} title={n.label}
                aria-label={n.label} aria-current={page === n.page ? 'page' : undefined}
                onClick={() => { onNavigate(n.page); setDrawer(false) }}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d={n.icon} /></svg>
                <span className="label">{n.label}</span>
              </button>
            </div>
          ))}
        </nav>
        <button type="button" className="nav-item collapse" onClick={collapse} aria-expanded={!collapsed}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d={collapsed ? 'M9 5l7 7-7 7' : 'M15 5l-7 7 7 7'} />
          </svg>
          <span className="label">Collapse</span>
        </button>
      </aside>
      <button type="button" className="scrim" aria-label="Close menu" onClick={() => setDrawer(false)} />
      <main className="main">
        <header className="topbar">
          <button type="button" className="small-button menu" aria-expanded={drawer} onClick={() => setDrawer(true)}>Menu</button>
          <nav className="crumbs" aria-label="Breadcrumb">
            {detail ? <><button type="button" className="small-button" onClick={() => onNavigate(page)}>{label}</button><strong>{detail}</strong></>
              : <><span>StudyOS /</span><strong>{label}</strong></>}
          </nav>
          <div className="global-search">
            <input ref={search} type="search" value={query} onChange={e => setQuery(e.target.value)}
              aria-label="Search everything" placeholder="Search everything ( / )" />
            {q && <ul className="results">
              {hits.length === 0 && <li className="none">No matches. Try a shorter word.</li>}
              {hits.map(h => (
                <li key={h.key}><button type="button" onClick={() => { if (h.page) onNavigate(h.page); else onOpen(h.id); setQuery('') }}>
                  <span>{h.name}</span><small>{h.kind}</small>
                </button></li>
              ))}
            </ul>}
          </div>
          <QuickAdd />
          <span role="status" className={status === 'Saved' ? 'save-status ok' : 'save-status'}>{status}</span>
          <button type="button" className="small-button" onClick={onTheme}>{theme === 'dark' ? 'Light theme' : 'Dark theme'}</button>
        </header>
        {children}
      </main>
    </div>
  )
}
