import { unstable_cache } from 'next/cache'
import { createAdminClient } from '@/lib/supabase/admin'
import ImpactClient from './ImpactClient'
import '@/app/(pages)/Impact.css'
import '@/components/Button.css'

const getLessonCount = unstable_cache(
  async () => {
    const admin = createAdminClient()
    const { count } = await admin
      .from('lesson_progress')
      .select('*', { count: 'exact', head: true })
      .eq('completed', true)
    return count ?? 0
  },
  ['impact-lesson-count'],
  { revalidate: 300 }
)

const SITE = 'https://incentivefinance.org'

export const metadata = {
  title: 'Our Impact — Incentive',
  description: 'Incentive has reached over one million people, taught 1,200 students, and built chapters across 6 states. See our press coverage and community partners.',
  alternates: { canonical: `${SITE}/impact` },
  openGraph: {
    title: 'Our Impact — Incentive',
    description: 'Reaching 1M+ people, teaching 1,200 students, and growing across 6 states.',
    url: `${SITE}/impact`,
    type: 'website',
  },
}

export default async function ImpactPage() {
  const lessonCount = await getLessonCount()
  return <ImpactClient lessonCount={lessonCount} />
}
