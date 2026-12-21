import { cache } from 'react'
import { createClient } from '@/lib/supabase/server'

// Per-request cached auth — deduplicates the getUser() call across
// the page component and TeachShell, which both need it.
export const getTeacherUser = cache(async () => {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  return user
})

// Per-request cached class list — deduplicates the groups query
// across the page component and TeachShell.
export const getTeacherClasses = cache(async (userId: string) => {
  const supabase = await createClient()
  const { data } = await supabase
    .from('groups')
    .select('id, name, code, period, grade, subject')
    .eq('owner_id', userId)
    .eq('kind', 'class')
    .is('archived_at', null)
    .order('created_at', { ascending: false })
  return data ?? []
})

export function resolveClass(classes: any[], classId?: string | null) {
  if (!classes.length) return null
  return (classId ? classes.find((c: any) => c.id === classId) : null) ?? classes[0]
}
