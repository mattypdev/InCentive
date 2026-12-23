'use client'
import { useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Check, ChevronDown } from 'lucide-react'
import { joinClassAsStudent } from '@/app/actions/auth'

// ─── Join screen ──────────────────────────────────────────────────────────────
function JoinScreen({ userId }) {
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [pending, startTransition] = useTransition()
  const router = useRouter()

  function handleCodeChange(e) {
    const v = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4)
    setCode(v)
    setError('')
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (code.length !== 4) { setError('Enter your 4-character class code.'); return }
    startTransition(async () => {
      const result = await joinClassAsStudent(code)
      if (result.error) { setError(result.error); return }
      router.push('/learn/class')
      router.refresh()
    })
  }

  return (
    <div className="mc-join-wrap">
      <h1 className="mc-join-heading">Join your class</h1>
      <p className="mc-join-help">Ask your teacher for the 4-letter class code.</p>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, width: '100%', maxWidth: 320 }}>
        <input
          className="mc-code-box"
          type="text"
          inputMode="text"
          value={code}
          onChange={handleCodeChange}
          placeholder="ABCD"
          maxLength={4}
          aria-label="Class code"
          autoFocus
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="characters"
          spellCheck={false}
        />
        {error && <p className="mc-join-error" role="alert">{error}</p>}
        <button
          className="mc-join-btn"
          type="submit"
          disabled={pending || code.length !== 4}
        >
          {pending ? 'Joining…' : 'Join class'}
        </button>
      </form>
      <p className="mc-join-islands">
        No code yet?{' '}
        <Link href="/learn">Keep learning on Islands</Link>
      </p>
    </div>
  )
}

// ─── Due chip ─────────────────────────────────────────────────────────────────
function DueChip({ due_at, chipKind }) {
  if (!due_at) return null
  const label = chipKind === 'late'
    ? `Late · ${fmt(due_at)}`
    : chipKind === 'soon'
    ? `Due ${fmt(due_at)}`
    : `Due ${fmt(due_at)}`
  return <span className={`mc-due-chip mc-due-chip--${chipKind}`}>{label}</span>
}

function fmt(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

// ─── Up next card ─────────────────────────────────────────────────────────────
function UpNextCard({ assignment }) {
  if (!assignment) return null
  const items = assignment.items ?? []
  const nextIdx = items.findIndex(i => !i.done)

  return (
    <div className="mc-upnext">
      <p className="mc-card-label">Up next</p>
      <div className="mc-upnext-top">
        <div>
          <h2 className="mc-upnext-title">{assignment.title}</h2>
          {assignment.pinned && (
            <p className="mc-upnext-pinned">Your teacher put this first</p>
          )}
        </div>
        <DueChip due_at={assignment.due_at} chipKind={assignment.chipKind} />
      </div>

      {items.length > 0 && (
        <ul className="mc-checklist" aria-label="Lessons in this assignment">
          {items.map((item, i) => {
            const isCurrent = !item.done && i === nextIdx
            const kind = item.done ? 'done' : isCurrent ? 'cur' : 'rest'
            return (
              <li key={item.id} className="mc-check-item">
                <span className={`mc-check-icon mc-check-icon--${kind}`} aria-hidden="true">
                  {kind === 'done' ? <Check size={12} strokeWidth={3} /> :
                   kind === 'cur'  ? '→' : ''}
                </span>
                <span style={item.done ? { textDecoration: 'line-through', opacity: 0.6 } : {}}>
                  {item.lessonTitle}
                </span>
                {item.done && item.score !== null && (
                  <span className="mc-check-score">{item.score}%</span>
                )}
              </li>
            )
          })}
        </ul>
      )}

      {nextIdx >= 0 && (
        <Link
          href={`/learn/unit/${items[nextIdx].id.split('-').slice(0,2).join('-')}?lesson=${items[nextIdx].id}&from=class`}
          className="mc-continue-btn"
        >
          Continue: {items[nextIdx].lessonTitle}
        </Link>
      )}
    </div>
  )
}

// ─── To do row ────────────────────────────────────────────────────────────────
function TodoRow({ a }) {
  const pct = a.total > 0 ? Math.round((a.doneCount / a.total) * 100) : 0
  const nextItem = (a.items ?? []).find(i => !i.done)

  return (
    <div className="mc-assign-row">
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
          <span className="mc-assign-title">{a.title}</span>
          <DueChip due_at={a.due_at} chipKind={a.chipKind} />
        </div>
        <div className="mc-assign-meta">{a.total} lesson{a.total !== 1 ? 's' : ''}</div>
        {a.total > 1 && (
          <div className="mc-assign-progress" style={{ marginTop: 4 }}>
            <div className="mc-progress-track">
              <div className="mc-progress-fill" style={{ width: `${pct}%` }} />
            </div>
            <span>{a.doneCount} of {a.total}</span>
          </div>
        )}
      </div>
      {nextItem ? (
        <Link
          href={`/learn/unit/${nextItem.id.split('-').slice(0,2).join('-')}?lesson=${nextItem.id}&from=class`}
          className="mc-assign-btn"
        >
          {a.doneCount > 0 ? 'Continue' : 'Start'}
        </Link>
      ) : null}
    </div>
  )
}

// ─── Done row ─────────────────────────────────────────────────────────────────
function DoneRow({ a }) {
  const scores = (a.items ?? []).map(i => i.score).filter(s => s !== null && s !== undefined)
  const avg = scores.length ? Math.round(scores.reduce((s, v) => s + v, 0) / scores.length) : null
  const finishedAt = a.items?.reduce((latest, i) => {
    if (!i.done) return latest
    // find latest updated_at — not directly available here, so skip
    return latest
  }, null)

  return (
    <div className="mc-assign-row">
      <span className="mc-assign-done-check" aria-label="Completed">
        <Check size={12} strokeWidth={3} />
      </span>
      <div style={{ flex: 1 }}>
        <div className="mc-assign-title">{a.title}</div>
        <div className="mc-assign-meta">
          {avg !== null ? `${avg}% avg` : 'Completed'}
          {a.total > 1 ? ` · ${a.total} lessons` : ''}
        </div>
      </div>
    </div>
  )
}

// ─── Main class view ──────────────────────────────────────────────────────────
function ClassView({ classInfo, allClasses, upNext, todo, done, reviews, stats, islandBars }) {
  const [assignTab, setAssignTab] = useState('todo')
  const router = useRouter()

  return (
    <div className="mc-inner">
      {/* Header */}
      <div className="mc-header">
        <div className="mc-header-left">
          <p className="mc-eyebrow">
            {classInfo.period ? `${classInfo.period} · ` : ''}{classInfo.teacherName}
          </p>
          <h1 className="mc-class-name">{classInfo.name}</h1>
          {allClasses.length > 1 && (
            <div className="mc-switcher" role="group" aria-label="Switch class">
              {allClasses.map(c => (
                <button
                  key={c.id}
                  className={`mc-cls-btn${c.id === classInfo.id ? ' mc-cls-btn--active' : ''}`}
                  onClick={() => router.push(`/learn/class?class=${c.id}`)}
                >
                  {c.name}
                </button>
              ))}
            </div>
          )}
        </div>
        <Link href="/learn/class?join=1" className="mc-join-link">
          + Join another class
        </Link>
      </div>

      {/* Up next */}
      {upNext && <UpNextCard assignment={upNext} />}

      {/* Assignments card */}
      <div className="mc-card">
        <p className="mc-card-label">Assignments</p>
        <div className="mc-tabs" role="tablist">
          <button
            role="tab"
            aria-selected={assignTab === 'todo'}
            className={`mc-tab${assignTab === 'todo' ? ' mc-tab--active' : ''}`}
            onClick={() => setAssignTab('todo')}
          >
            To do <span className="mc-tab-count">{todo.length}</span>
          </button>
          <button
            role="tab"
            aria-selected={assignTab === 'done'}
            className={`mc-tab${assignTab === 'done' ? ' mc-tab--active' : ''}`}
            onClick={() => setAssignTab('done')}
          >
            Done <span className="mc-tab-count">{done.length}</span>
          </button>
        </div>

        {assignTab === 'todo' && (
          <>
            {todo.length === 0 ? (
              <div className="mc-empty">
                Nothing else is due. Free time?{' '}
                <Link href="/learn">Keep going on the Islands.</Link>
              </div>
            ) : (
              <div className="mc-assign-list">
                {todo.map(a => <TodoRow key={a.id} a={a} />)}
              </div>
            )}
          </>
        )}

        {assignTab === 'done' && (
          <>
            {done.length === 0 ? (
              <div className="mc-empty">Nothing finished yet — keep at it!</div>
            ) : (
              <div className="mc-assign-list">
                {done.map(a => <DoneRow key={a.id} a={a} />)}
              </div>
            )}
          </>
        )}
      </div>

      {/* My progress card */}
      <div className="mc-card">
        <p className="mc-card-label">My progress in this class</p>
        <div className="mc-stats-row">
          <div className="mc-stat">
            <span className="mc-stat-num">{stats.lessonsDone}</span>
            <span className="mc-stat-lbl">lessons done</span>
          </div>
          <div className="mc-stat">
            <span className="mc-stat-num">{stats.avgScore !== null ? `${stats.avgScore}%` : '—'}</span>
            <span className="mc-stat-lbl">avg score</span>
          </div>
          <div className="mc-stat">
            <span className="mc-stat-num">{stats.onTimeCount}</span>
            <span className="mc-stat-lbl">finished on time</span>
          </div>
        </div>
        {islandBars.length > 0 && (
          <div className="mc-island-bars">
            {islandBars.map(bar => {
              const pct = bar.total > 0 ? Math.round((bar.done / bar.total) * 100) : 0
              return (
                <div key={bar.label} className="mc-island-bar">
                  <span className="mc-island-bar-name">{bar.label}</span>
                  <div className="mc-island-bar-track">
                    <div className="mc-island-bar-fill" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="mc-island-bar-pct">{pct}%</span>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* From teacher card */}
      {reviews.length > 0 && (
        <div className="mc-card">
          <p className="mc-card-label">From your teacher</p>
          <div className="mc-review-list">
            {reviews.map(a => {
              const nextItem = (a.items ?? []).find(i => !i.done)
              return (
                <div key={a.id} className="mc-review-row">
                  <span className="mc-review-title">{a.title}</span>
                  {nextItem && (
                    <Link
                      href={`/learn/unit/${nextItem.id.split('-').slice(0,2).join('-')}`}
                      className="mc-assign-btn mc-assign-btn--ghost"
                      style={{ fontSize: 12, minHeight: 32, padding: '4px 12px' }}
                    >
                      Practice
                    </Link>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Footer note */}
      <p className="mc-footer-note">Only you and your teacher can see your scores here.</p>
    </div>
  )
}

// ─── Root export ──────────────────────────────────────────────────────────────
export default function MyClassClient(props) {
  const { mode, ...rest } = props

  if (mode === 'join') {
    return (
      <div className="mc-inner">
        <JoinScreen userId={rest.userId} />
      </div>
    )
  }

  return <ClassView {...rest} />
}
