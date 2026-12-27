import { useState } from 'react'
import { CATALOGUE, CATALOGUE_INFO, ELECTIVE_RULES, type CatalogueSubject, type Group } from './catalogue/hsc'
import { findSubject, mergeCatalogue } from './catalogue/merge'
import type { Subject } from './App'

const GROUPS: [Group, string][] = [['science', 'Science'], ['humanities', 'Humanities'], ['business', 'Business Studies']]

function savedGroup(): Group {
  try {
    const value = localStorage.getItem('studyos-group')
    return GROUPS.find(([key]) => key === value)?.[0] ?? 'science'
  } catch { return 'science' }
}

export default function CataloguePanel({ subjects, onImport }: {
  subjects: Subject[]; onImport: (next: (current: Subject[]) => Subject[]) => void
}) {
  const [group, setGroup] = useState(savedGroup)
  const [picked, setPicked] = useState<string[]>([])
  const sections: [string, string, (s: CatalogueSubject) => boolean][] = [
    ['Compulsory', 'Taken by every group.', s => s.compulsory],
    ['Group electives (not all are required)', ELECTIVE_RULES[group], s => s.elective.includes(group)],
    ['Optional fourth subject', 'At most one, and not one already taken as an elective. Colleges may offer fewer.',
      s => s.fourth.includes(group)],
  ]

  function chooseGroup(next: Group) {
    setGroup(next)
    setPicked([])
    try { localStorage.setItem('studyos-group', next) } catch { /* preference only */ }
  }

  return (
    <details className="panel catalogue" open={subjects.length === 0}>
      <summary>Add from the HSC catalogue ({CATALOGUE_INFO.session})</summary>
      <div className="group-tabs">
        {GROUPS.map(([key, label]) => (
          <button key={key} type="button" aria-pressed={group === key} onClick={() => chooseGroup(key)}>{label}</button>
        ))}
      </div>
      {sections.map(([title, rule, match]) => (
        <fieldset key={title}>
          <legend>{title}</legend>
          <p className="sources">{rule}</p>
          {CATALOGUE.filter(match).map(item => {
            const existing = findSubject(subjects, item)
            const done = existing !== undefined
              && mergeCatalogue([existing], [item])[0].chapters.length === existing.chapters.length
            return (
              <label key={item.id}>
                <input
                  type="checkbox" disabled={done} checked={done || picked.includes(item.id)}
                  onChange={e => setPicked(list => e.target.checked ? [...list, item.id] : list.filter(id => id !== item.id))}
                />
                <span>
                  {item.name}
                  <small>
                    {done ? 'Added' : item.chapters.length ? `${item.chapters.length} chapters` : 'Chapters not verified: add your own'}
                    {` · ${item.code ? `Code ${item.code}${item.codeSource === 'college websites' ? '' : ' (unofficial)'}` : 'Code unverified'}`}
                    {` · ${item.textbook ?? 'Textbook unverified'}`}
                  </small>
                </span>
              </label>
            )
          })}
        </fieldset>
      ))}
      <button
        type="button" className="import-button" disabled={picked.length === 0}
        onClick={() => {
          const items = CATALOGUE.filter(s => picked.includes(s.id))
          onImport(current => mergeCatalogue(current, items))
          setPicked([])
        }}
      >
        Add selected ({picked.length})
      </button>
      <p className="sources">
        Checked {CATALOGUE_INFO.verifiedOn}. Sources:{' '}
        {CATALOGUE_INFO.sources.map(s => <a key={s.url} href={s.url} target="_blank" rel="noreferrer">{s.label}</a>)}
      </p>
    </details>
  )
}
