import { DIMENSIONS, type Chapter, type Dimension } from './storage'

// Each dimension is counted on its own: chapters at or above the named level.
const TARGETS: [Dimension, number][] = [['coverage', 2], ['learning', 2], ['practice', 2], ['revision', 1], ['mastery', 2]]

export function Bars({ chapters, only }: { chapters: Chapter[]; only?: Dimension[] }) {
  return <>{TARGETS.filter(([key]) => !only || only.includes(key)).map(([key, min]) => {
    const d = DIMENSIONS.find(x => x.key === key)!
    const n = chapters.filter(c => c.progress[key] >= min).length
    return (
      <span className="bar" key={key}>{d.label}: {n} of {chapters.length} {d.levels[min].toLowerCase()}{min < d.levels.length - 1 ? ' or better' : ''}
        <progress value={n} max={chapters.length || 1} />
      </span>
    )
  })}</>
}
