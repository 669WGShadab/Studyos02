import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { Subject } from '../storage'
import './tokens.css'
import './shell.css'

const NAV = [
  { group: 'Workspace', page: 'Dashboard', label: 'Dashboard', icon: 'M4 4h7v7H4zM13 4h7v4h-7zM13 11h7v9h-7zM4 14h7v6H4z' },
  { group: '', page: 'Subjects', label: 'My subjects', icon: 'M5 4h14v16H5zM9 4v16' },
  { group: 'System', page: 'Backup & Restore', label: 'Backup & Restore', icon: 'M12 3v12M7 10l5 5 5-5M4 20h16' },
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
  const hits = !q ? [] : subjects.flatMap(s => [
    { key: `s${s.id}`, id: s.id, name: s.name, kind: 'Subject' },
    ...s.chapters.flatMap(c => [
      { key: `c${s.id}-${c.id}`, id: s.id, name: c.name, kind: `Chapter in ${s.name}` },
      ...(c.topics ?? []).map(t => ({ key: `t${s.id}-${c.id}-${t.id}`, id: s.id, name: t.name, kind: `Topic in ${s.name}` })),
    ]),
  ]).filter(h => h.name.toLowerCase().includes(q)).slice(0, 12)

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
              aria-label="Search everything" placeholder="Search subjects, chapters, topics ( / )" />
            {q && <ul className="results">
              {hits.length === 0 && <li className="none">No matches. Try a shorter word.</li>}
              {hits.map(h => (
                <li key={h.key}><button type="button" onClick={() => { onOpen(h.id); setQuery('') }}>
                  <span>{h.name}</span><small>{h.kind}</small>
                </button></li>
              ))}
            </ul>}
          </div>
          <span role="status" className={status === 'Saved' ? 'save-status ok' : 'save-status'}>{status}</span>
          <button type="button" className="small-button" onClick={onTheme}>{theme === 'dark' ? 'Light theme' : 'Dark theme'}</button>
        </header>
        {children}
      </main>
    </div>
  )
}
