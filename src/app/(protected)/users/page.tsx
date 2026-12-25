import { requireAdmin } from '@/lib/auth'
import { isAdminClientConfigured } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import type { Profile } from '@/lib/types'
import { UsersClient } from './users-client'

export default async function UsersPage() {
  const currentAdmin = await requireAdmin()
  const supabase = await createClient()

  const { data: profiles } = await supabase
    .from('profiles')
    .select('id, email, full_name, role, active, created_at, updated_at')
    .order('created_at', { ascending: true })

  return (
    <UsersClient
      users={(profiles ?? []) as Profile[]}
      currentAdminId={currentAdmin.id}
      adminClientReady={isAdminClientConfigured()}
    />
  )
}
