import { useState } from 'react'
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
  const [message, setMessage] = useState('')
  const [lastExport, setLastExport] = useState(() => read('studyos-last-export'))
  const count = (list: Subject[]) => `${list.length} subjects, ${list.reduce((n, s) => n + s.chapters.length, 0)} chapters`
  const today = () => new Date().toISOString().slice(0, 10)

  function exportData() {
    const now = new Date().toISOString()
    if (readOnly) return download(read(KEY) ?? '', `studyos-raw-${today()}.json`)
    download(JSON.stringify({ app: 'StudyOS', version: 1, exportedAt: now, subjects }, null, 2), `studyos-backup-${today()}.json`)
    try { localStorage.setItem('studyos-last-export', now) } catch { /* display only */ }
    setLastExport(now)
  }

  async function choose(file?: File) {
    setPreview(null)
    setMessage('')
    if (!file) return
    try { setPreview(parseBackup(await file.text())) }
    catch (error) { setMessage(`Nothing was changed. ${error instanceof Error ? error.message : ''}`) }
  }

  function restore() {
    if (!preview) return
    try { localStorage.setItem(`${KEY}-backup-before-restore`, JSON.stringify(subjects)) }
    catch { return setMessage('Nothing was changed: the safety copy of your current data could not be saved.') }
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
            Restoring <strong>replaces</strong> your current {count(subjects)}; it does not merge.</p>
          <button type="button" className="import-button" onClick={restore}>Replace my data</button>{' '}
          <button type="button" className="small-button" onClick={() => setPreview(null)}>Cancel</button>
        </>}
      </>}
      <p role="status">{message}</p>
    </section>
  )
}
