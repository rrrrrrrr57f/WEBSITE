import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import type { Profile } from '@/lib/types'

export async function getCurrentProfile(): Promise<Profile | null> {
  const supabase = await createClient()
  const { data: claimsData } = await supabase.auth.getClaims()
  const userId = claimsData?.claims?.sub

  if (!userId) {
    return null
  }

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('id, email, full_name, role, active, created_at, updated_at')
    .eq('id', userId)
    .single()

  if (error || !profile) {
    return null
  }

  return profile as Profile
}

export async function requireProfile(): Promise<Profile> {
  const profile = await getCurrentProfile()

  if (!profile) {
    redirect('/login')
  }

  if (!profile.active) {
    redirect('/login?error=inactive')
  }

  return profile
}

export async function requireAdmin(): Promise<Profile> {
  const profile = await requireProfile()

  if (profile.role !== 'admin') {
    redirect('/dashboard?error=forbidden')
  }

  return profile
}
