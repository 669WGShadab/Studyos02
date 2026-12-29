import { useState } from 'react'

export default function Settings({ theme, onTheme, onBackup }: { theme: string; onTheme: () => void; onBackup: () => void }) {
  const [view, setView] = useState(() => { try { return localStorage.getItem('studyos-view') ?? 'grid' } catch { return 'grid' } })
  return <div className="panel focus">
    <h2>Appearance</h2>
    <p><button type="button" className="small-button" onClick={onTheme}>Switch to {theme === 'dark' ? 'light' : 'dark'} theme</button></p>
    <h2>Subjects view</h2>
    <select aria-label="Subjects view" value={view} onChange={e => {
      setView(e.target.value)
      try { localStorage.setItem('studyos-view', e.target.value) } catch { /* preference only */ }
    }}><option value="grid">Grid</option><option value="list">List</option></select>
    <h2>Your data</h2>
    <p className="sources">Everything is stored in this browser only. Download a backup regularly.</p>
    <button type="button" className="import-button" onClick={onBackup}>Open Backup & Restore</button>
  </div>
}
