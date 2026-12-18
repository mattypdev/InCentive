import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { islands as staticIslands, islandUnitIds, units as staticUnits, lessons as staticLessons } from '@/lib/content/islands'
import TeachShell from '../../TeachShell'
import NewAssignmentClient from './NewAssignmentClient'

export const metadata = { title: 'New Assignment · Incentive Teach' }

// Map static slug → display slug used throughout the teacher UI
const SLUG_REMAP = { basics: 'the-basics' }

export default async function NewAssignmentPage({ searchParams }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login?next=/teach/assignments/new')

  const params = await searchParams
  const classId = params?.class
  const initialIsland = params?.island ?? null   // e.g. 'the-basics'

  const { data: classes } = await supabase
    .from('groups')
    .select('id, name, code, period')
    .eq('owner_id', user.id)
    .eq('kind', 'class')
    .is('archived_at', null)
    .order('created_at', { ascending: false })

  if (!classes?.length) redirect('/teach/classes/new')
  const activeClass = classId ? classes.find(c => c.id === classId) : classes[0]
  if (!activeClass) redirect('/teach/classes/new')

  // Build content tree from static source (always available, no RLS issues)
  const content = staticIslands.map(isl => {
    const displaySlug = SLUG_REMAP[isl.slug] ?? isl.slug
    const unitIds = islandUnitIds[isl.slug] ?? []
    return {
      slug: displaySlug,
      title: isl.title,
      units: unitIds.map(uid => {
        const unit = staticUnits.find(u => u.id === uid)
        if (!unit) return null
        return {
          id: uid,
          title: unit.title,
          lessons: staticLessons
            .filter(l => l.unitId === uid)
            .map(l => ({ id: l.id, title: l.title })),
        }
      }).filter(Boolean),
    }
  })

  // Student list for "choose students" toggle
  const { data: members } = await supabase
    .from('group_members')
    .select('user_id')
    .eq('group_id', activeClass.id)
    .eq('role', 'student')

  const studentIds = (members ?? []).map(m => m.user_id)
  let students = []
  if (studentIds.length) {
    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, first_name, last_initial')
      .in('id', studentIds)
    students = (profiles ?? []).map(p => ({
      id: p.id,
      name: `${p.first_name ?? ''} ${p.last_initial ? p.last_initial + '.' : ''}`.trim(),
    }))
  }

  // When ?island=the-basics, pre-select that island and auto-pick its first unit
  const preSelectUnitId = initialIsland
    ? (content.find(isl => isl.slug === initialIsland)?.units?.[0]?.id ?? null)
    : null

  return (
    <div className="teach-layout">
      <TeachShell activeHref="/teach/assignments" classId={activeClass.id} />
      <NewAssignmentClient
        groupId={activeClass.id}
        content={content}
        students={students}
        backHref={`/teach/assignments?class=${activeClass.id}`}
        initialIsland={initialIsland}
        preSelectUnitId={preSelectUnitId}
      />
    </div>
  )
}
