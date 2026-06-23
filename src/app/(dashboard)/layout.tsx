'use client'

import { useEffect, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { createClient } from '@/lib/supabase/client'
import { MessageSquare, Compass, Shirt, Grid, Settings, User, LogOut, Menu, X, Lock } from "lucide-react"

const SIDEBAR_ITEMS = [
  { href: '/stylist', label: 'AI Stylist Chat', icon: MessageSquare },
  { href: '/outfits', label: 'Outfit Generator', icon: Compass },
  { href: '/tryon', label: 'Virtual Try-On', icon: Shirt },
  { href: '/wardrobe', label: 'Digital Wardrobe', icon: Shirt },
  { href: '/gallery', label: 'Community Feed', icon: Grid },
  { href: '/profile', label: 'Profile Settings', icon: Settings },
]

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()
  
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<any>(null)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  // Load user & profile details
  useEffect(() => {
    async function loadUserData() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/login')
        return
      }
      setUser(user)

      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

      if (data) {
        setProfile(data)
      }
    }
    loadUserData()
  }, [supabase, router])

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  const profileName = profile?.full_name || user?.email?.split('@')[0] || 'User'
  const avatarUrl = profile?.avatar_url || ''

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 flex flex-col lg:flex-row">
      
      {/* Mobile Header */}
      <header className="lg:hidden h-16 bg-zinc-900/40 border-b border-zinc-900 px-6 flex items-center justify-between shrink-0 sticky top-0 z-30 backdrop-blur-md">
        <Link href="/stylist" className="font-heading text-lg font-black text-white flex items-center gap-2">
          <Shirt className="w-5 h-5 text-indigo-400" />
          FitCheck
        </Link>
        
        <div className="flex items-center gap-4">
          <Link href="/profile" className="w-7 h-7 rounded-full overflow-hidden border border-zinc-800 bg-zinc-900 flex items-center justify-center">
            {avatarUrl ? (
              <img src={avatarUrl} alt={profileName} className="w-full h-full object-cover" />
            ) : (
              <User className="w-3.5 h-3.5 text-zinc-500" />
            )}
          </Link>
          <button 
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-1 rounded-lg border border-zinc-800 text-zinc-400 hover:text-white"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-zinc-900/20 border-r border-zinc-900 p-6 justify-between h-screen shrink-0 sticky top-0">
        <div className="space-y-8">
          <div>
            <Link href="/stylist" className="font-heading text-xl font-black text-white flex items-center gap-2">
              <Shirt className="w-6 h-6 text-indigo-400" />
              FitCheck
            </Link>
            <span className="text-[10px] text-zinc-550 uppercase tracking-widest font-extrabold mt-1.5 block">
              AI Fashion Coordinator
            </span>
          </div>

          <nav className="space-y-1.5">
            {SIDEBAR_ITEMS.map(item => {
              const isActive = pathname.startsWith(item.href)
              const Icon = item.icon
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-zinc-850 text-white shadow-sm'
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
          {profile?.is_admin && (
            <Link
              href="/admin"
              className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-indigo-650/10 border border-indigo-500/20 hover:bg-indigo-600 text-indigo-300 hover:text-white transition-all text-xs font-bold"
            >
              <Lock className="w-3.5 h-3.5" />
              Admin Portal
            </Link>
          )}

          <div className="flex items-center gap-3">
            <Link href="/profile" className="w-9 h-9 rounded-full border border-zinc-850 bg-zinc-900 flex items-center justify-center overflow-hidden shrink-0 hover:border-zinc-700 transition-colors">
              {avatarUrl ? (
                <img src={avatarUrl} alt={profileName} className="w-full h-full object-cover" />
              ) : (
                <User className="w-4.5 h-4.5 text-zinc-500" />
              )}
            </Link>
            <div className="min-w-0 flex-1">
              <span className="block text-xs font-bold text-zinc-200 truncate">{profileName}</span>
              <span className="block text-[9px] text-zinc-550 truncate">{user?.email}</span>
            </div>
            <button 
              onClick={handleSignOut}
              className="p-2 text-zinc-500 hover:text-zinc-300 transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-4.5 h-4.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer Navigation */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-black z-45 lg:hidden"
            />
            {/* Drawer body */}
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.25 }}
              className="fixed top-0 bottom-0 left-0 w-64 bg-zinc-950 border-r border-zinc-900 p-6 z-50 flex flex-col justify-between lg:hidden"
            >
              <div className="space-y-6">
                <div className="flex justify-between items-center pb-4 border-b border-zinc-900">
                  <span className="font-heading text-lg font-black text-white flex items-center gap-1.5">
                    <Shirt className="w-5 h-5 text-indigo-400" />
                    Menu
                  </span>
                  <button 
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="p-1 rounded-lg border border-zinc-900 text-zinc-500 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <nav className="space-y-1">
                  {SIDEBAR_ITEMS.map(item => {
                    const isActive = pathname.startsWith(item.href)
                    const Icon = item.icon
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                          isActive
                            ? 'bg-zinc-905 text-white shadow-sm border border-zinc-850'
                            : 'text-zinc-400 hover:text-zinc-200'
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
                {profile?.is_admin && (
                  <Link
                    href="/admin"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl bg-indigo-650 text-white text-xs font-bold"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    Admin Portal
                  </Link>
                )}
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full border border-zinc-800 overflow-hidden bg-zinc-900 flex items-center justify-center">
                      {avatarUrl ? (
                        <img src={avatarUrl} alt={profileName} className="w-full h-full object-cover" />
                      ) : (
                        <User className="w-4 h-4 text-zinc-500" />
                      )}
                    </div>
                    <div className="min-w-0 max-w-[120px]">
                      <span className="block text-xs font-bold text-zinc-200 truncate">{profileName}</span>
                    </div>
                  </div>
                  <button 
                    onClick={handleSignOut}
                    className="p-1.5 text-zinc-500 hover:text-rose-400 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main Panel Content Area */}
      <div className="flex-1 flex flex-col min-w-0 relative overflow-y-auto">
        {profile && !profile.body_shape && pathname !== '/onboarding' && (
          <div className="bg-gradient-to-r from-indigo-950/80 via-purple-950/80 to-zinc-950/80 border-b border-indigo-500/20 px-6 py-3 flex items-center justify-between gap-4 shrink-0 text-xs text-indigo-200 backdrop-blur-md">
            <div className="flex items-center gap-2">
              <Shirt className="w-4 h-4 text-indigo-400 shrink-0 animate-pulse" />
              <span>
                <strong>Profile Incomplete:</strong> Complete your style onboarding to unlock personalized AI coordinates, virtual try-ons, and style briefs.
              </span>
            </div>
            <Link
              href="/onboarding"
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-3 py-1.5 rounded-lg shrink-0 transition-colors shadow-md shadow-indigo-500/10"
            >
              Start Onboarding
            </Link>
          </div>
        )}
        {children}
      </div>

    </div>
  )
}
