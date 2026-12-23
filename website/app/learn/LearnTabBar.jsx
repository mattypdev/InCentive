'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { createClient } from '@/lib/supabase/client'
import './class/MyClass.css'

export default function LearnTabBar() {
  const { currentUser, profile } = useAuth()
  const pathname = usePathname()
  const [dueCount, setDueCount] = useState(0)

  const isStudent = currentUser && !profile?.is_teacher

  useEffect(() => {
    if (!isStudent) return
    let cancelled = false
    async function fetchDue() {
      const supabase = createClient()
      // Get student's class group_ids
      const { data: memberships } = await supabase
        .from('group_members')
        .select('group_id')
        .eq('user_id', currentUser.id)
        .eq('role', 'student')
      if (!memberships?.length || cancelled) return

      const groupIds = memberships.map(m => m.group_id)

      // Get non-draft assignments for those groups
      const { data: assignments } = await supabase
        .from('assignments')
        .select('id, items, lesson_id')
        .in('group_id', groupIds)
        .eq('is_draft', false)
      if (!assignments?.length || cancelled) return

      // Get student's completed lesson IDs
      const { data: progress } = await supabase
        .from('lesson_progress')
        .select('lesson_id')
        .eq('user_id', currentUser.id)
        .eq('completed', true)

      const done = new Set((progress ?? []).map(r => r.lesson_id))

      let due = 0
      for (const a of assignments) {
        const items = Array.isArray(a.items) && a.items.length > 0
          ? a.items
          : a.lesson_id ? [{ id: a.lesson_id }] : []
        const allDone = items.length > 0 && items.every(i => done.has(i.id))
        if (!allDone) due++
      }
      if (!cancelled) setDueCount(due)
    }
    fetchDue()
    return () => { cancelled = true }
  }, [isStudent, currentUser?.id])

  if (!isStudent) return null

  const onIslands = pathname === '/learn'
  const onClass   = pathname.startsWith('/learn/class')

  return (
    <nav className="learn-tabs" aria-label="Learn sections">
      <Link
        href="/learn"
        className={`learn-tab${onIslands ? ' learn-tab--active' : ''}`}
        aria-current={onIslands ? 'page' : undefined}
      >
        Islands
      </Link>
      <Link
        href="/learn/class"
        className={`learn-tab${onClass ? ' learn-tab--active' : ''}`}
        aria-current={onClass ? 'page' : undefined}
      >
        My class
        {dueCount > 0 && (
          <span className="learn-tab-badge" aria-label={`${dueCount} due`}>
            {dueCount} due
          </span>
        )}
      </Link>
    </nav>
  )
}
