export const dynamic = 'force-dynamic'

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { allUnits } from '@/data/levels'
import MyClassClient from './MyClassClient'
import LearnTabBar from '../LearnTabBar'
import './MyClass.css'

// Build a flat map of lessonId → { title, unitTitle, unitId }
const LESSON_MAP = {}
// Build a map of unitId → lesson IDs (for unit-type assignment items)
const UNIT_LESSON_IDS = {}
for (const unit of allUnits) {
  UNIT_LESSON_IDS[unit.id] = (unit.lessons ?? []).map(l => l.id)
  for (const lesson of (unit.lessons ?? [])) {
    LESSON_MAP[lesson.id] = { title: lesson.title, unitTitle: unit.title, unitId: unit.id }
  }
}

// SECTIONS for island progress bars (from LearnClient)
const SECTIONS = [
  { id: 's1', label: 'The Basics',          unitIds: ['u1-1','u1-2','u1-3','u1-4','u2-1','u2-2'] },
  { id: 's2', label: 'Banking & Budgeting',  unitIds: ['u2-3','u3-1','u3-2','u3-3','u4-1','u4-2'] },
  { id: 's3', label: 'Taxes & Investing',    unitIds: ['u4-3','u5-1','u5-2','u6-1','u7-1','u7-2'] },
  { id: 's4', label: 'Markets & Business',   unitIds: ['u7-3','u7-4','u7-5','u8-1','u9-1','u10-1'] },
  { id: 's5', label: 'Advanced Topics',      unitIds: ['u11-1','u12-1','u13-1','u14-1','u15-1'] },
  { id: 's6', label: 'Finance & Psychology', unitIds: ['u16-1','u17-1','u18-1','u19-1','u21-1','u22-1'] },
]

function getIslandForLesson(lessonId) {
  const unitId = LESSON_MAP[lessonId]?.unitId
  if (!unitId) return null
  return SECTIONS.find(s => s.unitIds.includes(unitId)) ?? null
}

export default async function MyClassPage({ searchParams }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/learn')

  // Check if teacher — teachers don't have a My Class page
  const { data: profile } = await supabase
    .from('profiles')
    .select('first_name, is_teacher')
    .eq('id', user.id)
    .maybeSingle()

  if (profile?.is_teacher) redirect('/teach')

  const admin = createAdminClient()

  // Load student's class memberships + group details in parallel with their own profile
  const [membershipsRes] = await Promise.all([
    admin
      .from('group_members')
      .select('group_id, groups(id, name, period, owner_id, settings)')
      .eq('user_id', user.id)
      .eq('role', 'student'),
  ])

  const memberships = (membershipsRes.data ?? []).filter(
    m => m.groups && !m.groups.archived_at
  )

  // Resolve active class from URL param or first
  const params = await searchParams
  const classId = params?.class ?? null

  // No class OR explicit join request — render join screen
  if (!memberships.length || params?.join === '1') {
    return (
      <main className="mc-root">
        <LearnTabBar />
        <MyClassClient mode="join" userId={user.id} />
      </main>
    )
  }
  const activeGroup = (classId
    ? memberships.find(m => m.group_id === classId)
    : null) ?? memberships[0]
  const cls = activeGroup.groups

  // Fetch teacher profile
  const teacherRes = admin
    .from('profiles')
    .select('first_name, last_initial, name')
    .eq('id', cls.owner_id)
    .maybeSingle()

  // Fetch assignments + student's lesson_progress in parallel
  const [
    teacherData,
    assignmentsRes,
    progressRes,
  ] = await Promise.all([
    teacherRes,
    supabase
      .from('assignments')
      .select('id, title, due_at, opens_at, settings, items, lesson_id, is_review')
      .eq('group_id', cls.id)
      .eq('is_draft', false)
      .order('due_at', { ascending: true, nullsFirst: false }),
    admin
      .from('lesson_progress')
      .select('lesson_id, score, completed')
      .eq('user_id', user.id)
      .eq('completed', true),
  ])

  const teacher = teacherData.data
  const assignments = assignmentsRes.data ?? []
  const progressRows = progressRes.data ?? []
  const completedMap = {}  // lessonId → { score }
  for (const r of progressRows) {
    completedMap[r.lesson_id] = { score: r.score }
  }

  // ── Enrich assignments ──────────────────────────────────────────────────────
  const now = new Date()

  function getItems(a) {
    if (Array.isArray(a.items) && a.items.length > 0) return a.items
    if (a.lesson_id) return [{ id: a.lesson_id, type: 'lesson' }]
    return []
  }

  // Expand a unit item to its individual lesson IDs for completion checking
  function expandItem(item) {
    if (item.type === 'unit') return UNIT_LESSON_IDS[item.id] ?? []
    return [item.id]
  }

  function assignmentStatus(a) {
    const items = getItems(a)
    if (!items.length) return { done: false, doneCount: 0, total: 0 }
    // For unit items, check if all lessons in that unit are done
    const lessonIds = items.flatMap(expandItem)
    if (!lessonIds.length) return { done: false, doneCount: 0, total: items.length }
    const doneCount = lessonIds.filter(id => completedMap[id]).length
    return { done: doneCount === lessonIds.length, doneCount, total: lessonIds.length }
  }

  function dueChipKind(due_at) {
    if (!due_at) return 'none'
    const due = new Date(due_at)
    if (due < now) return 'late'
    const diff = (due - now) / (1000 * 60 * 60 * 24)
    if (diff <= 2) return 'soon'
    return 'ok'
  }

  const enriched = assignments.map(a => {
    const items = getItems(a)
    const { done, doneCount, total } = assignmentStatus(a)
    const chipKind = dueChipKind(a.due_at)
    const pinned = a.settings?.pin_up_next === true
    const title = a.title || (items.length === 1 ? (LESSON_MAP[items[0].id]?.title ?? 'Assignment') : `${items.length} lessons`)
    // Enrich items with lesson info and completion status
    const enrichedItems = items.map(it => ({
      ...it,
      lessonTitle: LESSON_MAP[it.id]?.title ?? it.id,
      done: !!completedMap[it.id],
      score: completedMap[it.id]?.score ?? null,
    }))
    return { ...a, title, items: enrichedItems, done, doneCount, total, chipKind, pinned }
  })

  const todo = enriched.filter(a => !a.done && !a.is_review)
  const done = enriched.filter(a => a.done && !a.is_review)
  const reviews = enriched.filter(a => a.is_review && !a.done)

  // ── Up next ─────────────────────────────────────────────────────────────────
  const upNext = todo.find(a => a.pinned) ?? todo[0] ?? null

  // ── My progress stats ───────────────────────────────────────────────────────
  // Count lessons from class assignments that the student has completed
  const classLessonIds = new Set()
  for (const a of assignments) {
    for (const it of getItems(a)) {
      for (const id of expandItem(it)) classLessonIds.add(id)
    }
  }
  const classDone = [...classLessonIds].filter(id => completedMap[id])
  const scores = classDone.map(id => completedMap[id]?.score).filter(s => s !== null && s !== undefined)
  const avgScore = scores.length ? Math.round(scores.reduce((s, v) => s + v, 0) / scores.length) : null
  const onTimeCount = done.length  // simplified: finished assignments

  // Island progress bars (only islands that have lessons in this class's assignments)
  const islandProgress = {}
  for (const id of classLessonIds) {
    const sec = getIslandForLesson(id)
    if (!sec) continue
    if (!islandProgress[sec.id]) {
      islandProgress[sec.id] = { label: sec.label, total: 0, done: 0 }
    }
    islandProgress[sec.id].total++
    if (completedMap[id]) islandProgress[sec.id].done++
  }
  const islandBars = Object.values(islandProgress)

  // ── Serialize for client ─────────────────────────────────────────────────────
  const classInfo = {
    id: cls.id,
    name: cls.name,
    period: cls.period,
    teacherName: teacher ? `${teacher.first_name ?? ''} ${teacher.last_initial ? teacher.last_initial + '.' : ''}`.trim() : 'Your teacher',
  }

  const allClasses = memberships.map(m => ({
    id: m.group_id,
    name: m.groups.name,
  }))

  const stats = {
    lessonsDone: classDone.length,
    total: classLessonIds.size,
    avgScore,
    onTimeCount,
  }

  return (
    <main className="mc-root">
      <LearnTabBar />
      <MyClassClient
        mode="class"
        userId={user.id}
        classInfo={classInfo}
        allClasses={allClasses}
        upNext={upNext}
        todo={todo}
        done={done}
        reviews={reviews}
        stats={stats}
        islandBars={islandBars}
      />
    </main>
  )
}
