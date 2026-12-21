/**
 * Seed 30 students + 10 assignments into a test teacher class.
 *
 * Run (after `supabase start`):
 *   SUPABASE_SERVICE_KEY=<service_role_key> npx tsx scripts/seed-teacher-test.ts
 *
 * The service role key is in `supabase status` output.
 * If a "Seed Teacher" account already exists it is reused.
 */
import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL     = process.env.SUPABASE_URL     ?? 'http://127.0.0.1:54321'
const SUPABASE_SERVICE = process.env.SUPABASE_SERVICE_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY ?? ''

if (!SUPABASE_SERVICE) {
  console.error('Set SUPABASE_SERVICE_KEY or SUPABASE_SERVICE_ROLE_KEY')
  process.exit(1)
}

const sb = createClient(SUPABASE_URL, SUPABASE_SERVICE, {
  auth: { autoRefreshToken: false, persistSession: false },
})

function rand(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function pin() {
  return String(rand(100000, 999999))
}

const TEACHER_EMAIL = 'seedteacher@test.incentive'
const TEACHER_PASS  = 'password123'
const CLASS_NAME    = 'Load Test Class (30 students)'

const FIRST_NAMES = ['Aisha','Jordan','Leo','Maya','Carlos','Priya','Marcus','Zoe','Ethan','Sofia',
  'Noah','Lily','James','Ella','Liam','Ava','Lucas','Emma','Oliver','Isabella','Elijah','Mia',
  'William','Charlotte','Benjamin','Amelia','Henry','Harper','Sebastian','Evelyn']
const LAST_INITIALS = 'ABCDEFGHJKLMNPQRSTVWXYZ'.split('')

const UNIT_IDS = [
  'basics-1','basics-2','basics-3',
  'budgeting-1','budgeting-2',
  'investing-1','investing-2',
  'credit-1','taxes-1','insurance-1',
]
const LESSON_IDS = [
  'basics-1-intro','basics-1-needs-vs-wants','basics-2-intro','basics-2-income',
  'budgeting-1-intro','budgeting-2-50-30-20','investing-1-stocks','investing-2-etfs',
  'credit-1-scores','taxes-1-w2',
]

async function main() {
  console.log('Seeding teacher test data…\n')

  // 1. Ensure teacher account
  let teacherId: string
  const { data: existing } = await sb.auth.admin.listUsers()
  const existingTeacher = existing?.users?.find(u => u.email === TEACHER_EMAIL)
  if (existingTeacher) {
    teacherId = existingTeacher.id
    console.log(`✓ Teacher exists: ${teacherId}`)
  } else {
    const { data, error } = await sb.auth.admin.createUser({
      email: TEACHER_EMAIL, password: TEACHER_PASS, email_confirm: true,
    })
    if (error || !data?.user) { console.error('Failed to create teacher:', error); process.exit(1) }
    teacherId = data.user.id
    console.log(`✓ Teacher created: ${teacherId}`)
  }

  // 2. Ensure teacher profile
  await sb.from('profiles').upsert({ id: teacherId, name: 'Seed Teacher', first_name: 'Seed', is_teacher: true }, { onConflict: 'id' })

  // 3. Find or create class
  let classId: string
  const { data: existingClass } = await sb.from('groups').select('id').eq('owner_id', teacherId).eq('name', CLASS_NAME).maybeSingle()
  if (existingClass) {
    classId = existingClass.id
    console.log(`✓ Class exists: ${classId}`)
  } else {
    const code = Math.random().toString(36).slice(2, 8).toUpperCase()
    const { data, error } = await sb.from('groups').insert({
      owner_id: teacherId, name: CLASS_NAME, kind: 'class', code,
    }).select('id').single()
    if (error || !data) { console.error('Failed to create class:', error); process.exit(1) }
    classId = data.id
    // Add teacher as owner member
    await sb.from('group_members').upsert({ group_id: classId, user_id: teacherId, role: 'owner' }, { onConflict: 'group_id,user_id' })
    console.log(`✓ Class created: ${classId}`)
  }

  // 4. Create 30 students
  console.log('\nCreating 30 students…')
  for (let i = 0; i < 30; i++) {
    const firstName = FIRST_NAMES[i]
    const lastInitial = LAST_INITIALS[i % LAST_INITIALS.length]
    const username = `${firstName.toLowerCase()}.${lastInitial.toLowerCase()}${rand(10, 99)}`
    const classEmail = `${username}@class.incentive`
    const studentPin = pin()

    let userId: string
    const { data: existingU } = await sb.auth.admin.listUsers()
    const eu = existingU?.users?.find(u => u.email === classEmail)
    if (eu) {
      userId = eu.id
    } else {
      const { data, error } = await sb.auth.admin.createUser({
        email: classEmail, password: studentPin, email_confirm: true,
      })
      if (error || !data?.user) { console.error(`  Failed student ${i}:`, error?.message); continue }
      userId = data.user.id
    }

    await sb.from('profiles').upsert({
      id: userId, name: `${firstName} ${lastInitial}.`, first_name: firstName, last_initial: lastInitial,
      class_email: classEmail, is_class_account: true,
    }, { onConflict: 'id' })

    await sb.from('group_members').upsert({ group_id: classId, user_id: userId, role: 'student' }, { onConflict: 'group_id,user_id' })

    // Add some lesson_progress so the overview has data
    if (i < 15) {
      const lessonId = LESSON_IDS[i % LESSON_IDS.length]
      await sb.from('lesson_progress').upsert({
        user_id: userId, lesson_id: lessonId, score: rand(60, 100), completed: true,
      }, { onConflict: 'user_id,lesson_id' })
    }

    process.stdout.write('.')
  }
  console.log(' done')

  // 5. Create 10 assignments
  console.log('\nCreating 10 assignments…')
  const now = new Date()
  for (let i = 0; i < 10; i++) {
    const dueDate = new Date(now.getTime() + (i + 1) * 7 * 86400000)
    const { error } = await sb.from('assignments').insert({
      group_id: classId,
      title: `Assignment ${i + 1}: ${UNIT_IDS[i].replace(/-/g, ' ')}`,
      unit_id: UNIT_IDS[i],
      is_draft: false,
      opens_at: now.toISOString(),
      due_at: dueDate.toISOString(),
    })
    if (error) console.error(`  Assignment ${i} error:`, error.message)
    else process.stdout.write('.')
  }
  console.log(' done')

  console.log(`
✅  Seed complete!

Teacher login:  ${TEACHER_EMAIL} / ${TEACHER_PASS}
Class name:     ${CLASS_NAME}

Now navigate to http://localhost:3000/teach to test timings.
`)
}

main().catch(console.error)
