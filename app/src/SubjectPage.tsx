import { useState, type ComponentProps } from 'react'
import SubjectView from './SubjectView'
import { Bars } from './summary'

export default function SubjectPage(props: ComponentProps<typeof SubjectView>) {
  const [tab, setTab] = useState('Chapters')
  const { chapters } = props.subject
  const noted = chapters.filter(c => c.notes?.trim())
  return <>
    <div className="tabs">
      {['Chapters', 'Progress', 'Notes'].map(t => <button type="button" key={t} aria-pressed={tab === t} onClick={() => setTab(t)}>{t}</button>)}
    </div>
    {tab === 'Chapters' && <SubjectView {...props} />}
    {tab === 'Progress' && <div className="panel" style={{ display: 'grid', gap: 16 }}><Bars chapters={chapters} /></div>}
    {tab === 'Notes' && (noted.length === 0
      ? <p className="empty-state">No notes yet. Open a chapter and write under its topics and ratings.</p>
      : noted.map(c => <article className="panel section" key={c.id}><h2>{c.name}</h2><p className="note">{c.notes}</p></article>))}
  </>
}
