import Link from 'next/link'
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { getTeacherUser, getTeacherClasses, resolveClass } from './teachCache'
import { Home, ClipboardList, BarChart2, Users, Settings, Plus } from 'lucide-react'

const NAV = [
  { href: '/teach',             label: 'Overview',     icon: Home },
  { href: '/teach/assignments', label: 'Assignments',  icon: ClipboardList },
  { href: '/teach/progress',    label: 'Progress',     icon: BarChart2 },
  { href: '/teach/students',    label: 'Students',     icon: Users },
]

export default async function TeachShell({ activeHref, classId, assignmentCount }) {
  const user = await getTeacherUser()

  let activeClass = null
  let studentCount = 0
  let badge = assignmentCount ?? null

  if (user) {
    const classes = await getTeacherClasses(user.id)
    activeClass = resolveClass(classes, classId)

    if (activeClass) {
      const admin = createAdminClient()
      const supabase = await createClient()

      // Parallelize the two count queries
      const [{ count: sc }, badgeRes] = await Promise.all([
        admin
          .from('group_members')
          .select('user_id', { count: 'exact', head: true })
          .eq('group_id', activeClass.id)
          .eq('role', 'student'),
        badge === null
          ? supabase
              .from('assignments')
              .select('id', { count: 'exact', head: true })
              .eq('group_id', activeClass.id)
              .eq('is_draft', false)
              .gt('opens_at', new Date(0).toISOString())
          : Promise.resolve({ count: badge }),
      ])
      studentCount = sc ?? 0
      if (badge === null) badge = badgeRes.count ?? 0
    }
  }

  const q = activeClass ? `?class=${activeClass.id}` : ''

  function isActive(href) {
    if (href === '/teach') return activeHref === '/teach'
    return activeHref === href || activeHref?.startsWith(href + '/')
  }

  return (
    <aside className="t-side">
      {activeClass ? (
        <div className="t-cls">
          <span className="t-cls-name">
            {activeClass.period ? `${activeClass.period} · ` : ''}{activeClass.name}
          </span>
          <span className="t-cls-meta">
            {studentCount} student{studentCount !== 1 ? 's' : ''} · code {activeClass.code}
          </span>
        </div>
      ) : (
        <div className="t-cls" style={{ opacity: 0.5 }}>
          <span className="t-cls-name">No class yet</span>
        </div>
      )}

      {NAV.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={activeClass ? `${href}${q}` : href}
          className={`t-nav-link${isActive(href) ? ' on' : ''}`}
        >
          <Icon size={17} />
          {label}
          {label === 'Assignments' && badge !== null && badge > 0 && (
            <span className="t-count">{badge}</span>
          )}
        </Link>
      ))}

      <div className="t-side-gap" />

      <div className="t-side-footer">
        <Link href={activeClass ? `/teach/students${q}#class-settings` : '/teach/students#class-settings'} className="t-nav-link">
          <Settings size={15} />
          Class settings
        </Link>
        <Link href="/teach/classes/new" className="t-nav-link">
          <Plus size={15} />
          New class
        </Link>
      </div>
    </aside>
  )
}
