import { useState } from 'react'
import { WORK_KEY, isWork, loadWork, type Work } from './work'
import { KEY, parseBackup, type Subject } from './storage'

function download(text: string, name: string) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}

const read = (key: string) => { try { return localStorage.getItem(key) } catch { return null } }

export default function Backup({ subjects, readOnly, onRestore }: {
  subjects: Subject[]; readOnly: boolean; onRestore: (subjects: Subject[]) => void
}) {
  const [preview, setPreview] = useState<ReturnType<typeof parseBackup> | null>(null)
  const [work, setWork] = useState<Work | null>(null)
  const [message, setMessage] = useState('')
  const [lastExport, setLastExport] = useState(() => read('studyos-last-export'))
  const count = (list: Subject[]) => `${list.length} subjects, ${list.reduce((n, s) => n + s.chapters.length, 0)} chapters`
  const today = () => new Date().toISOString().slice(0, 10)

  function exportData() {
    const now = new Date().toISOString()
    if (readOnly) return download(read(KEY) ?? '', `studyos-raw-${today()}.json`)
    const saved = loadWork()
    if (saved.error) setMessage(`${saved.error} The download contains subjects only.`)
    download(JSON.stringify({ app: 'StudyOS', version: 1, exportedAt: now, subjects, work: saved.error ? undefined : saved.work }, null, 2), `studyos-backup-${today()}.json`)
    try { localStorage.setItem('studyos-last-export', now) } catch { /* display only */ }
    setLastExport(now)
  }

  async function choose(file?: File) {
    setPreview(null)
    setMessage('')
    if (!file) return
    try {
      const text = await file.text()
      const parsed = parseBackup(text)
      const extra: unknown = JSON.parse(text).work
      if (extra !== undefined && !isWork(extra)) throw new Error('The planner data in this backup is invalid.')
      setWork(extra ?? null)
      setPreview(parsed)
    }
    catch (error) { setMessage(`Nothing was changed. ${error instanceof Error ? error.message : ''}`) }
  }

  function restore() {
    if (!preview) return
    try { localStorage.setItem(`${KEY}-backup-before-restore`, JSON.stringify(subjects)) }
    catch { return setMessage('Nothing was changed: the safety copy of your current data could not be saved.') }
    if (work) {
      try {
        const old = localStorage.getItem(WORK_KEY)
        if (old !== null) localStorage.setItem(`${WORK_KEY}-before-restore`, old)
        // Backups made before this update have no library items: keep the current ones.
        localStorage.setItem(WORK_KEY, JSON.stringify({ ...work, items: work.items ?? loadWork().work.items }))
      } catch { return setMessage('Nothing was changed: the planner data could not be saved.') }
    }
    onRestore(preview.subjects)
    setPreview(null)
    setMessage('Backup restored. Check the save status at the top.')
  }

  return (
    <section className="panel backup">
      <h2>Export</h2>
      <p>Current data: {count(subjects)}. Last export: {lastExport ? new Date(lastExport).toLocaleString() : 'never'}.</p>
      <button type="button" className="import-button" onClick={exportData}>
        {readOnly ? 'Download unreadable saved data' : 'Download backup'}
      </button>
      {!readOnly && <>
        <h2>Restore</h2>
        <input type="file" accept=".json,application/json" aria-label="Backup file"
          onChange={e => { void choose(e.target.files?.[0]); e.target.value = '' }} />
        {preview && <>
          <p>Backup from {new Date(preview.exportedAt).toLocaleString()}: {count(preview.subjects)}.
            Restoring <strong>replaces</strong> your current {count(subjects)}; it does not merge.
            {work ? ` Planner tasks (${work.tasks.length}) and study sessions (${work.sessions.length}) are replaced too.${work.items ? ` So are ${work.items.length} library items (notes, cards and so on).` : ' Your library items are kept.'}`
              : ' This backup has no planner data, so your tasks and sessions stay as they are.'}</p>
          <button type="button" className="import-button" onClick={restore}>Replace my data</button>{' '}
          <button type="button" className="small-button" onClick={() => setPreview(null)}>Cancel</button>
        </>}
      </>}
      <p role="status">{message}</p>
    </section>
  )
}
