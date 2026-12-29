import { useEffect, useState } from 'react'
import { day, useWork, type Item } from './work'
import type { Subject } from './storage'

type Question = Item & { options: string[] }
const wrongChoices = (i: Item) => (i.choices ?? '').split('\n').map(s => s.trim()).filter(s => s && s !== i.body.trim())
const shuffle = <T,>(list: T[]) => list.map(v => [Math.random(), v] as const).sort((a, b) => a[0] - b[0]).map(x => x[1])

export default function Quiz({ subjects }: { subjects: Subject[] }) {
  const { work, error, save } = useWork()
  const [subjectId, setSubjectId] = useState(0)
  const [count, setCount] = useState(10)
  const [minutes, setMinutes] = useState(0)
  const [quiz, setQuiz] = useState<Question[]>([])
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [index, setIndex] = useState(0)
  const [left, setLeft] = useState(0)
  const [done, setDone] = useState(false)
  const pool = (work.items ?? []).filter(i => i.type === 'question' && i.body.trim() && wrongChoices(i).length
    && (!subjectId || i.subjectId === subjectId))
  const correct = (q: Question) => answers[q.id] === q.body.trim()
  const q = quiz[index]

  function start() {
    setQuiz(shuffle(pool).slice(0, count).map(i => ({ ...i, options: shuffle([i.body.trim(), ...wrongChoices(i)]) })))
    setAnswers({}); setIndex(0); setDone(false); setLeft(minutes * 60)
  }
  function finish() {
    setDone(true)
    const next = new Date(); next.setDate(next.getDate() + 1)
    save(w => ({ ...w, items: w.items?.map(i => {
      const asked = quiz.find(x => x.id === i.id)
      return !asked ? i : { ...i, wrong: !correct(asked), date: correct(asked) ? i.date : day(next) }
    }) }))
  }
  // Time running out ends the quiz.
  useEffect(() => {
    if (done || !quiz.length || !minutes) return
    const t = window.setTimeout(() => { if (left <= 1) finish(); setLeft(left - 1) }, 1000)
    return () => window.clearTimeout(t)
  })

  if (!quiz.length) return <div className="panel focus">
    {error && <p className="error-banner">{error}</p>}
    <div className="toolbar">
      <select aria-label="Subject" value={subjectId} onChange={e => setSubjectId(Number(e.target.value))}>
        <option value={0}>All subjects</option>{subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
      </select>
      <select aria-label="Number of questions" value={count} onChange={e => setCount(Number(e.target.value))}>
        {[5, 10, 20, 50].map(n => <option key={n} value={n}>Up to {n} questions</option>)}
      </select>
      <select aria-label="Time limit" value={minutes} onChange={e => setMinutes(Number(e.target.value))}>
        {[0, 5, 10, 20, 30].map(n => <option key={n} value={n}>{n ? `${n} minutes` : 'No time limit'}</option>)}
      </select>
    </div>
    <button type="button" className="import-button" disabled={!pool.length} onClick={start}>Start quiz</button>
    <p className="sources">{pool.length ? `${pool.length} questions ready.` : 'No quiz questions yet. In Question bank, add a question with its answer and at least one wrong choice.'}</p>
  </div>

  if (done) return <div className="panel focus">
    <h2>Score: {quiz.filter(correct).length} of {quiz.length}</h2>
    {error && <p className="error-banner">{error}</p>}
    {quiz.map(x => <div className="section" key={x.id}>
      <strong>{correct(x) ? 'Correct' : 'Wrong'}: {x.title}</strong>
      {!correct(x) && <p className="note">Your answer: {answers[x.id] ?? 'none'}{'\n'}Correct answer: {x.body}</p>}
    </div>)}
    <button type="button" className="import-button" onClick={() => setQuiz([])}>New quiz</button>
  </div>

  return <div className="panel focus">
    <p className="sources">Question {index + 1} of {quiz.length}{minutes ? ` · ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')} left` : ''}</p>
    <fieldset className="choices"><legend>{q.title}</legend>
      {q.options.map(o => <label key={o}>
        <input type="radio" name={`q${q.id}`} checked={answers[q.id] === o} onChange={() => setAnswers({ ...answers, [q.id]: o })} /> {o}
      </label>)}
    </fieldset>
    <div className="toolbar">
      <button type="button" className="small-button" disabled={!index} onClick={() => setIndex(index - 1)}>Previous</button>
      <button type="button" className="small-button" disabled={index === quiz.length - 1} onClick={() => setIndex(index + 1)}>Next</button>
      <button type="button" className="import-button" onClick={() => {
        if (window.confirm(`Submit? ${Object.keys(answers).length} of ${quiz.length} answered.`)) finish()
      }}>Submit</button>
      <button type="button" className="delete-button" onClick={() => setQuiz([])}>Quit</button>
    </div>
  </div>
}
