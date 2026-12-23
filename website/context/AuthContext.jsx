'use client'
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { allUnits } from '@/data/levels'
import { clearStoredProgress } from '@/lib/guestProgress'
import { clearShopData } from '@/lib/shop'
import { loadShopFromCloud } from '@/lib/shopSync'
import { readStreak, writeStreak, advanceStreak, clearStreak } from '@/lib/streak'

const AuthContext = createContext(null)

// ── Cache helpers ──────────────────────────────────────────────────────────
// We persist { userId, profile } to localStorage so the navbar and any other
// auth-aware UI can restore the correct state synchronously before the first
// paint, avoiding any flash of the wrong (guest) state on reload.

const CACHE_KEY = 'incentive_auth_cache'

function readCache() {
  try { return JSON.parse(localStorage.getItem(CACHE_KEY) ?? 'null') }
  catch { return null }
}

function writeCache(userId, profile) {
  try { localStorage.setItem(CACHE_KEY, JSON.stringify({ userId, profile })) }
  catch {}
}

function clearCache() {
  try { localStorage.removeItem(CACHE_KEY) } catch {}
}

// ── XP helpers ────────────────────────────────────────────────────────────

const rewardMap = {}
allUnits.forEach(u => {
  rewardMap[u.id] = u.centsReward ?? 0
  if (u.lessons) u.lessons.forEach(l => { rewardMap[l.id] = l.centsReward ?? 0 })
})

function computeXP(rows) {
  let total = 0
  rows.forEach(r => {
    const pct = (r.score ?? 0) / 100
    if (rewardMap[r.lesson_id] !== undefined) {
      total += Math.round(rewardMap[r.lesson_id] * pct)
    } else if (r.lesson_id === 'capstone') {
      total += Math.round(400 * pct)
    } else if (r.lesson_id.endsWith('-test')) {
      total += Math.round(200 * pct)
    }
  })
  return total
}

// ── Provider ──────────────────────────────────────────────────────────────

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null)
  const [profile,     setProfile]     = useState(null)
  const [loading,     setLoading]     = useState(true)
  const [streak,      setStreak]      = useState(0)
  // Login modal visibility, so any component can open it
  const [loginOpen,   setLoginOpen]   = useState(false)
  const openLogin  = useCallback(() => setLoginOpen(true), [])
  const closeLogin = useCallback(() => setLoginOpen(false), [])
  const supabase = createClient()

  // Restore cached state before the browser paints so the UI is immediately
  // correct on reload. useLayoutEffect fires synchronously after the DOM is
  // updated but before paint — no flash of the guest state.
  useLayoutEffect(() => {
    const cached = readCache()
    if (cached?.userId) {
      setCurrentUser(prev => prev ?? { id: cached.userId })
      if (cached.profile) setProfile(prev => prev ?? cached.profile)
    }
    setStreak(readStreak().count)
  }, [])

  async function fetchProfile(userId) {
    // Check cache to skip lesson_progress + shop for teachers on initial load
    const cached = readCache()
    const likelyTeacher = cached?.profile?.is_teacher

    let profileData, progressData
    if (likelyTeacher) {
      ;({ data: profileData } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle())
    } else {
      ;[{ data: profileData }, { data: progressData }] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
        supabase.from('lesson_progress').select('lesson_id, score').eq('user_id', userId).eq('completed', true),
      ])
    }

    const isTeacher = profileData?.is_teacher
    const computedXP = isTeacher ? 0 : (progressData ? computeXP(progressData) : 0)
    const storedXP   = profileData?.xp ?? 0
    const xp         = isTeacher ? 0 : Math.max(computedXP, storedXP)
    const updated = { ...(profileData ?? {}), xp }
    setProfile(updated)
    writeCache(userId, updated)
    if (!isTeacher) loadShopFromCloud(userId)

    // Sync streak from cloud — cloud wins when its date is >= local (handles multi-device / cleared cache)
    if (profileData?.streak_last_date) {
      const local = readStreak()
      if (!local.lastDate || profileData.streak_last_date >= local.lastDate) {
        writeStreak({ count: profileData.streak_count ?? 0, lastDate: profileData.streak_last_date })
        setStreak(profileData.streak_count ?? 0)
      }
    }
  }

  async function ensureProfile(user) {
    const { data: existing } = await supabase.from('profiles').select('id').eq('id', user.id).maybeSingle()
    if (!existing) {
      const name = user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split('@')[0] || ''
      await supabase.from('profiles').upsert({ id: user.id, name }, { onConflict: 'id' })
    }
  }

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setCurrentUser(session?.user ?? null)
      if (session?.user) {
        if (_event === 'SIGNED_IN' || _event === 'INITIAL_SESSION') {
          await ensureProfile(session.user)
          if (_event === 'SIGNED_IN' && session.user.app_metadata?.provider !== 'email') {
            window.location.href = '/learn'
          }
        }
        fetchProfile(session.user.id)
      } else {
        setProfile(null)
        clearCache()
        clearStoredProgress()
        clearShopData()
        setStreak(readStreak().count)
      }
      if (_event === 'INITIAL_SESSION') setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  async function signUp(name, email, password, role) {
    const { data, error } = await supabase.auth.signUp({ email, password })
    if (error) throw error
    const profileData = { id: data.user.id, name }
    if (role === 'teacher') profileData.is_teacher = true
    await supabase.from('profiles').upsert(profileData, { onConflict: 'id' })
    await fetchProfile(data.user.id)
  }

  async function logIn(email, password, role) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
    if (data.user) {
      const profileData = { id: data.user.id, name: data.user.email.split('@')[0] }
      if (role === 'teacher') profileData.is_teacher = true
      await supabase.from('profiles').upsert(profileData, { onConflict: 'id' })
      setCurrentUser(data.user)
      await fetchProfile(data.user.id)
    }
  }

  async function signInWithGoogle() {
    const { error } = await supabase.auth.signInWithOAuth({ provider: 'google' })
    if (error) throw error
  }

  async function logOut() {
    await supabase.auth.signOut()
    clearCache()
  }

  async function refreshProfile() { if (currentUser) await fetchProfile(currentUser.id) }

  function bumpXP(amount) {
    setProfile(prev => {
      if (!prev) return { xp: amount }
      const updated = { ...prev, xp: (prev.xp ?? 0) + amount }
      if (currentUser?.id) writeCache(currentUser.id, updated)
      return updated
    })
  }

  function setXP(amount) {
    setProfile(prev => prev ? { ...prev, xp: amount } : { xp: amount })
  }

  // Returns { count, isNew } — call on every lesson completion
  function bumpStreak() {
    const result = advanceStreak()
    setStreak(result.count)
    if (result.isNew && currentUser?.id) {
      const { count, lastDate } = readStreak()
      supabase.from('profiles')
        .update({ streak_count: count, streak_last_date: lastDate })
        .eq('id', currentUser.id)
        .then(() => {})
    }
    return result
  }

  return (
    <AuthContext.Provider value={{ currentUser, profile, loading, signUp, logIn, logOut, signInWithGoogle, refreshProfile, bumpXP, setXP, streak, bumpStreak, loginOpen, openLogin, closeLogin }}>
      {children}
    </AuthContext.Provider>
  )
}

export default AuthProvider

export function useAuth() {
  return useContext(AuthContext)
}
