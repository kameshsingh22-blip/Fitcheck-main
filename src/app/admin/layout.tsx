import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import AdminSidebar from '@/components/layout/AdminSidebar'

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Fetch admin profile details
  const { data: profile, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (error || !profile || !profile.is_admin) {
    redirect('/dashboard')
  }

  const adminName = profile.full_name || 'Admin User'
  const adminAvatarUrl = profile.avatar_url

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 flex">
      {/* Admin Sidebar Navigation */}
      <AdminSidebar adminName={adminName} adminAvatarUrl={adminAvatarUrl} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen relative overflow-y-auto">
        {children}
      </div>
    </div>
  )
}
