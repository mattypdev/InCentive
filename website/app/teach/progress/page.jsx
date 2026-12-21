import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import TeachShell from '../TeachShell'
import { scoreClass, scoreLabel, avatarColor } from '@/lib/teachUtils'
import { getTeacherUser, getTeacherClasses, resolveClass } from '../teachCache'

export const metadata = { title: 'Progress · Incentive Teach' }

export default async function ProgressPage({ searchParams }) {
  console.time('[teach/progress] total')
  const user = await getTeacherUser()
  if (!user) redirect('/login?next=/teach/progress')

  const params = await searchParams
  const classId = params?.class

  const classes = await getTeacherClasses(user.id)
  if (!classes?.length) redirect('/teach/classes/new')
  const activeClass = resolveClass(classes, classId)
  if (!activeClass) redirect('/teach/classes/new')

  const q = `?class=${activeClass.id}`
  const supabase = await createClient()
  const admin = createAdminClient()

  console.time('[teach/progress] parallel batch 1')
  // Run members, assignment count, islands, and units in parallel —
  // none depend on each other at this point.
  const [membersRes, assignCountRes, islandsRes, unitsRes] = await Promise.all([
    admin
      .from('group_members')
      .select('user_id')
      .eq('group_id', activeClass.id)
      .eq('role', 'student'),
    supabase
      .from('assignments')
      .select('id', { count: 'exact', head: true })
      .eq('group_id', activeClass.id)
      .eq('is_draft', false),
    supabase.from('islands').select('slug, title, sort').order('sort'),
    supabase.from('units').select('id, island, title, sort').order('sort'),
  ])

  console.timeEnd('[teach/progress] parallel batch 1')

  const studentIds = (membersRes.data ?? []).map(m => m.user_id)
  const assignmentCount = assignCountRes.count ?? 0
  const islands = islandsRes.data ?? []
  const units = unitsRes.data ?? []

  let students = []
  let scores = {}

  if (studentIds.length) {
    console.time('[teach/progress] profiles+lp')
    const [profilesRes, lpRes] = await Promise.all([
      admin.from('profiles').select('id, first_name, last_initial').in('id', studentIds),
      admin.from('lesson_progress').select('user_id, lesson_id, score, completed').in('user_id', studentIds).eq('completed', true),
    ])

    console.timeEnd('[teach/progress] profiles+lp')
    const profiles = profilesRes.data ?? []
    const lp = lpRes.data ?? []

    students = profiles.map(p => ({
      id: p.id,
      name: `${p.first_name ?? ''} ${p.last_initial ? p.last_initial + '.' : ''}`.trim(),
    }))

    for (const p of profiles) {
      scores[p.id] = {}
      for (const unit of units) {
        const unitLessons = lp.filter(l => l.user_id === p.id && l.lesson_id?.startsWith(unit.id))
        if (!unitLessons.length) {
          scores[p.id][unit.id] = null
        } else {
          const avg = unitLessons.reduce((a, b) => a + (b.score ?? 0), 0) / unitLessons.length
          scores[p.id][unit.id] = Math.round(avg)
        }
      }
    }
  }

  // Group units by island
  const islandMap = {}
  for (const isl of islands) {
    islandMap[isl.slug] = { ...isl, units: units.filter(u => u.island === isl.slug) }
  }
  const islandList = Object.values(islandMap).filter(isl => isl.units.length > 0)

  console.timeEnd('[teach/progress] total')
  return (
    <div className="teach-layout">
      <TeachShell activeHref="/teach/progress" classId={activeClass.id} />
      <main className="t-main">

        <div className="t-hrow">
          <div>
            <h1>Progress</h1>
            <p className="t-sub">{activeClass.period ? `${activeClass.period} · ` : ''}{activeClass.name} · {students.length} student{students.length !== 1 ? 's' : ''}</p>
          </div>
        </div>

        {students.length === 0 ? (
          <div className="t-card">
            <div className="t-empty">
              <h3>No students yet</h3>
              <p>Add students to see their progress here.</p>
              <Link href={`/teach/students${q}`} className="t-btn">Add students</Link>
            </div>
          </div>
        ) : !assignmentCount ? (
          <>
            <div className="t-card" style={{ marginBottom: 16 }}>
              <div style={{ marginBottom: 14 }}>
                <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 6 }}>No assignments yet</div>
                <p style={{ fontSize: 13, color: 'var(--t-mute)', marginBottom: 14 }}>
                  Assign lessons to see scores fill in here. Start with The Basics — it's the perfect first unit.
                </p>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <Link href={`/teach/assignments/new${q}&island=the-basics`} className="t-btn sm">
                    Assign The Basics, Unit 1
                  </Link>
                  <Link href={`/teach/assignments/new${q}`} className="t-btn ghost sm">
                    Pick other lessons
                  </Link>
                </div>
              </div>
            </div>

            {/* Faded grid preview */}
            <div className="t-card" style={{ padding: 0, opacity: 0.35, pointerEvents: 'none', userSelect: 'none' }} aria-hidden="true">
              <div className="t-pgrid" style={{ padding: '0 4px 8px' }}>
                <table>
                  <thead>
                    <tr>
                      <th className="name-col" style={{ paddingLeft: 10 }}>Student</th>
                      {islandList.slice(0, 3).map(isl => (
                        isl.units.slice(0, 2).map(u => (
                          <th key={u.id}>{u.title.length > 9 ? u.title.slice(0, 8) + '…' : u.title}</th>
                        ))
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {students.slice(0, 5).map(s => (
                      <tr key={s.id}>
                        <td className="name-col">
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
                            <div className="t-avatar" style={{ background: avatarColor(s.id), width: 24, height: 24, fontSize: 10 }}>
                              {s.name.split(' ').map(w => w[0] ?? '').join('').slice(0,2).toUpperCase()}
                            </div>
                            {s.name}
                          </div>
                        </td>
                        {islandList.slice(0, 3).map(isl => (
                          isl.units.slice(0, 2).map(u => (
                            <td key={u.id} className="pgrid-cell m0">—</td>
                          ))
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Score key */}
            <div style={{ display: 'flex', gap: 16, marginTop: 12, fontSize: 12, flexWrap: 'wrap', alignItems: 'center' }}>
              <span style={{ fontWeight: 700, color: 'var(--t-mute)' }}>Score key:</span>
              {[
                { label: '≥90%', cls: 'm4' },
                { label: '70–89%', cls: 'm3' },
                { label: '50–69%', cls: 'm2' },
                { label: '<50%', cls: 'm1' },
                { label: 'Not started', cls: 'm0' },
              ].map(k => (
                <div key={k.cls} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span className={`m ${k.cls}`} style={{ minWidth: 28, height: 20, fontSize: 10 }}>{k.label === 'Not started' ? '—' : ''}</span>
                  <span style={{ color: 'var(--t-mute)' }}>{k.label}</span>
                </div>
              ))}
            </div>
          </>
        ) : (
          <>
            <div className="t-card" style={{ padding: 0 }}>
              <div className="t-pgrid" style={{ padding: '0 4px 8px' }}>
                <table>
                  <thead>
                    <tr>
                      <th className="name-col" style={{ paddingLeft: 10 }}>Student</th>
                      {islandList.map(isl => (
                        isl.units.map(u => (
                          <th key={u.id} title={u.title}>
                            {u.title.length > 9 ? u.title.slice(0, 8) + '…' : u.title}
                          </th>
                        ))
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {students.map(s => (
                      <tr key={s.id}>
                        <td className="name-col">
                          <Link href={`/teach/progress/${s.id}${q}`} style={{ color: 'var(--t-teal)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}>
                            <div className="t-avatar" style={{ background: avatarColor(s.id), width: 24, height: 24, fontSize: 10 }}>
                              {s.name.split(' ').map(w => w[0] ?? '').join('').slice(0,2).toUpperCase()}
                            </div>
                            {s.name}
                          </Link>
                        </td>
                        {islandList.map(isl => (
                          isl.units.map(u => {
                            const sc = scores[s.id]?.[u.id] ?? null
                            return (
                              <td key={u.id} className={`pgrid-cell ${scoreClass(sc)}`} title={sc != null ? `${sc}%` : 'Not started'}>
                                {sc != null ? `${sc}%` : '—'}
                              </td>
                            )
                          })
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 16, marginTop: 12, fontSize: 12, flexWrap: 'wrap', alignItems: 'center' }}>
              <span style={{ fontWeight: 700, color: 'var(--t-mute)' }}>Score key:</span>
              {[
                { label: '≥90%', cls: 'm4' },
                { label: '70–89%', cls: 'm3' },
                { label: '50–69%', cls: 'm2' },
                { label: '<50%', cls: 'm1' },
                { label: 'Not started', cls: 'm0' },
              ].map(k => (
                <div key={k.cls} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span className={`m ${k.cls}`} style={{ minWidth: 28, height: 20, fontSize: 10 }}>{k.label === 'Not started' ? '—' : ''}</span>
                  <span style={{ color: 'var(--t-mute)' }}>{k.label}</span>
                </div>
              ))}
            </div>
          </>
        )}

      </main>
    </div>
  )
}
