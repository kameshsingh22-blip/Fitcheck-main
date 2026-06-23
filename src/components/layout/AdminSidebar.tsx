'use client'

import { usePathname, useRouter } from 'next/navigation'
import Link from 'next/link'
import { BarChart3, Users, Compass, MessageSquare, Heart, LogOut, ArrowLeft, Shirt, User } from "lucide-react"
import { createClient } from '@/lib/supabase/client'

interface AdminSidebarProps {
  adminName: string
  adminAvatarUrl: string | null
}

const SIDEBAR_ITEMS = [
  { href: '/admin', label: 'Overview', icon: BarChart3 },
  { href: '/admin/users', label: 'Users', icon: Users },
  { href: '/admin/gallery', label: 'Gallery Feed', icon: Compass },
  { href: '/admin/messages', label: 'Messages', icon: MessageSquare },
  { href: '/admin/testimonials', label: 'Testimonials', icon: Heart },
]

export default function AdminSidebar({ adminName, adminAvatarUrl }: AdminSidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <aside className="w-64 bg-zinc-900/40 border-r border-zinc-900 p-6 flex flex-col justify-between h-screen shrink-0 sticky top-0">
      
      <div className="space-y-8">
        {/* Title */}
        <div>
          <Link href="/admin" className="font-heading text-lg font-black text-white flex items-center gap-2">
            <Shirt className="w-5 h-5 text-indigo-400" />
            FitCheck Admin
          </Link>
          <span className="text-[10px] text-zinc-550 uppercase tracking-widest font-extrabold mt-1.5 block">
            Management Panel
          </span>
        </div>

        {/* Navigation items */}
        <nav className="space-y-1.5">
          {SIDEBAR_ITEMS.map((item) => {
            const isActive = pathname === item.href
            const Icon = item.icon
            
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-zinc-800 text-white shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/30'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-400' : 'text-zinc-500'}`} />
                {item.label}
              </Link>
            )
          })}
        </nav>
      </div>

      <div className="space-y-4 pt-6 border-t border-zinc-900">
        
        {/* User Card */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full border border-zinc-800 bg-zinc-900 flex items-center justify-center overflow-hidden shrink-0">
            {adminAvatarUrl ? (
              <img src={adminAvatarUrl} alt={adminName} className="w-full h-full object-cover" />
            ) : (
              <User className="w-4.5 h-4.5 text-zinc-500" />
            )}
          </div>
          <div className="min-w-0">
            <span className="block text-xs font-bold text-zinc-200 truncate">{adminName}</span>
            <span className="block text-[9px] text-indigo-400 font-extrabold uppercase tracking-wider">Super Administrator</span>
          </div>
        </div>

        {/* Buttons */}
        <div className="space-y-1.5">
          <Link
            href="/dashboard"
            className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl bg-zinc-950 border border-zinc-900 hover:border-zinc-800 text-zinc-450 hover:text-zinc-250 transition-all text-[11px] font-bold"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to App
          </Link>
          
          <button
            onClick={handleSignOut}
            className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500 text-rose-400 hover:text-white transition-all text-[11px] font-bold"
          >
            <LogOut className="w-3.5 h-3.5" />
            Log Out
          </button>
        </div>

      </div>

    </aside>
  )
}
