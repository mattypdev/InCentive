import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies()
    const cookieNames = cookieStore.getAll().map(c => c.name)

    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      console.error('[/api/progress] auth failed:', authError?.message ?? 'no user', '| cookies:', cookieNames)
      return NextResponse.json(
        { ok: false, error: authError?.message ?? 'Not authenticated', cookieNames },
        { status: 401 },
      )
    }

    const body = await req.json()
    const { lessonId, unitId, score, earned } = body
    console.log('[/api/progress] saving user', user.id, 'lesson', lessonId, 'score', score, 'earned', earned)

    const admin = createAdminClient()
    const now = new Date().toISOString()

    const { error: lpError } = await admin.from('lesson_progress').upsert(
      { user_id: user.id, lesson_id: lessonId, completed: true, score, updated_at: now },
      { onConflict: 'user_id,lesson_id' },
    )
    if (lpError) {
      console.error('[/api/progress] lesson_progress error:', lpError.message)
      return NextResponse.json({ ok: false, error: lpError.message }, { status: 500 })
    }

    if (unitId) {
      const { error: unitErr } = await admin.from('lesson_progress').upsert(
        { user_id: user.id, lesson_id: unitId, completed: true, score: 100, updated_at: now },
        { onConflict: 'user_id,lesson_id' },
      )
      if (unitErr) console.error('[/api/progress] unit upsert error:', unitErr.message)
    }

    if (earned > 0) {
      const { data: prof } = await admin.from('profiles').select('xp').eq('id', user.id).maybeSingle()
      const { error: xpErr } = await admin.from('profiles')
        .update({ xp: (prof?.xp ?? 0) + earned })
        .eq('id', user.id)
      if (xpErr) console.error('[/api/progress] xp update error:', xpErr.message)
    }

    console.log('[/api/progress] success for', user.id)
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('[/api/progress] unexpected error:', err)
    return NextResponse.json({ ok: false, error: String(err) }, { status: 500 })
  }
}
