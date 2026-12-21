import { redirect } from 'next/navigation'
import { createAdminClient } from '@/lib/supabase/admin'
import TeachShell from '../TeachShell'
import StudentsClient from './StudentsClient'
import { getTeacherUser, getTeacherClasses, resolveClass } from '../teachCache'

export const metadata = { title: 'Students · Incentive Teach' }

export default async function StudentsPage({ searchParams }) {
  console.time('[teach/students] total')
  const user = await getTeacherUser()
  if (!user) redirect('/login?next=/teach/students')

  const params = await searchParams
  const classId = params?.class

  const classes = await getTeacherClasses(user.id)
  if (!classes?.length) redirect('/teach/classes/new')
  const activeClass = resolveClass(classes, classId)
  if (!activeClass) redirect('/teach/classes/new')

  // Load members (admin bypasses gm_self RLS)
  const admin = createAdminClient()
  const { data: members } = await admin
    .from('group_members')
    .select('user_id, role, joined_at')
    .eq('group_id', activeClass.id)
    .neq('role', 'owner')

  const studentMembers = (members ?? []).filter(m => m.role === 'student')
  const studentIds = studentMembers.map(m => m.user_id)

  let students = []
  if (studentIds.length) {
    const [profilesRes, streaksRes, lpRes] = await Promise.all([
      admin.from('profiles').select('id, first_name, last_initial, class_email, is_class_account').in('id', studentIds),
      admin.from('streaks').select('user_id, last_active_on').in('user_id', studentIds),
      admin.from('lesson_progress').select('user_id, score, completed').in('user_id', studentIds).eq('completed', true),
    ])

    const profiles = profilesRes.data ?? []
    const streaks = streaksRes.data ?? []
    const lp = lpRes.data ?? []

    students = studentMembers.map(m => {
      const p = profiles.find(pr => pr.id === m.user_id)
      const st = streaks.find(s => s.user_id === m.user_id)
      const userLp = lp.filter(l => l.user_id === m.user_id)
      const userScores = userLp.map(l => l.score).filter(s => s != null)
      const avgScore = userScores.length ? Math.round(userScores.reduce((a, b) => a + b, 0) / userScores.length) : null
      const lastActive = st?.last_active_on ?? null
      const daysAgo = lastActive ? Math.floor((Date.now() - new Date(lastActive).getTime()) / 86400000) : null
      return {
        id: m.user_id,
        name: p ? `${p.first_name ?? ''} ${p.last_initial ? p.last_initial + '.' : ''}`.trim() : 'Unknown',
        username: p?.class_email ?? null,
        isClassAccount: p?.is_class_account ?? false,
        joinedAt: m.joined_at,
        lastActiveDaysAgo: daysAgo,
        lessonsCount: userLp.length,
        avgScore,
        hasJoined: !!p,
      }
    })
  }

  // Co-teachers
  const coTeachers = (members ?? []).filter(m => m.role === 'co_teacher')

  console.timeEnd('[teach/students] total')
  return (
    <div className="teach-layout">
      <TeachShell activeHref="/teach/students" classId={activeClass.id} />
      <StudentsClient
        activeClass={activeClass}
        students={students}
        coTeachers={coTeachers}
      />
    </div>
  )
}
