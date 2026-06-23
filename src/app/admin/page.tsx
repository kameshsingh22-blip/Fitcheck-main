import { createClient } from '@/lib/supabase/server'
import { Users, Shirt, Compass, MessageSquare, TrendingUp, Activity, UserPlus, Clock, ChevronRight } from "lucide-react"
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default async function AdminOverviewPage() {
  const supabase = await createClient()

  // Fetch counts in parallel
  const [
    usersRes,
    outfitsRes,
    tryonsRes,
    postsRes,
    recentMessagesRes,
    recentPostsRes
  ] = await Promise.all([
    supabase.from('profiles').select('*', { count: 'exact', head: true }),
    supabase.from('outfits').select('*', { count: 'exact', head: true }),
    supabase.from('try_on_results').select('*', { count: 'exact', head: true }),
    supabase.from('gallery_posts').select('*', { count: 'exact', head: true }),
    supabase.from('contact_messages').select('*').order('created_at', { ascending: false }).limit(5),
    supabase.from('gallery_posts').select(`
      *,
      profiles (
        full_name,
        avatar_url
      )
    `).order('created_at', { ascending: false }).limit(5)
  ])

  const totalUsers = usersRes.count || 0
  const totalOutfits = outfitsRes.count || 0
  const totalTryons = tryonsRes.count || 0
  const totalPosts = postsRes.count || 0
  const recentMessages = recentMessagesRes.data || []
  const recentPosts = recentPostsRes.data || []

  // Metrics Data structure
  const metrics = [
    { label: 'Total Members', value: totalUsers, icon: Users, color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
    { label: 'Outfits Created', value: totalOutfits, icon: Shirt, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    { label: 'Virtual Try-Ons', value: totalTryons, icon: Activity, color: 'text-purple-400', bg: 'bg-purple-500/10' },
    { label: 'Shared Lookbooks', value: totalPosts, icon: Compass, color: 'text-amber-400', bg: 'bg-amber-500/10' },
  ]

  return (
    <div className="p-8 space-y-8 max-w-6xl w-full mx-auto">
      
      {/* Header */}
      <div>
        <h1 className="font-heading text-3xl font-black text-white flex items-center gap-2">
          <BarChartIcon />
          Analytics Dashboard
        </h1>
        <p className="text-xs text-zinc-400 mt-1">
          Monitor community interaction, virtual styling counts, and content moderation feeds.
        </p>
      </div>

      {/* Grid of Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((metric, i) => {
          const Icon = metric.icon
          return (
            <div key={i} className="bg-zinc-900/40 border border-zinc-850 rounded-2xl p-5 flex items-center gap-4">
              <div className={`w-11 h-11 rounded-xl ${metric.bg} flex items-center justify-center ${metric.color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <span className="block text-[9px] font-extrabold text-zinc-500 uppercase tracking-widest">{metric.label}</span>
                <span className="text-2xl font-black text-white mt-1 block">{metric.value}</span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Secondary split grids */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Recent Messages */}
        <div className="lg:col-span-7 bg-zinc-900/20 border border-zinc-850 rounded-3xl p-6 space-y-5">
          <div className="flex justify-between items-center pb-4 border-b border-zinc-850">
            <h3 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-indigo-400" />
              Recent Contact Inquiries
            </h3>
            <Link 
              href="/admin/messages" 
              className="text-[10px] text-zinc-500 hover:text-indigo-400 font-extrabold uppercase tracking-wide flex items-center gap-0.5"
            >
              Inbox
              <ChevronRight className="w-3 h-3" />
            </Link>
          </div>

          {recentMessages.length === 0 ? (
            <div className="text-center py-10 text-xs text-zinc-500 italic">
              No recent contact form submissions.
            </div>
          ) : (
            <div className="space-y-4">
              {recentMessages.map((msg: any) => (
                <div key={msg.id} className="bg-zinc-950/45 border border-zinc-900 rounded-2xl p-4 flex justify-between items-start gap-4">
                  <div className="space-y-1 min-w-0">
                    <span className="font-bold text-xs text-zinc-300 block truncate">{msg.subject}</span>
                    <p className="text-[10px] text-zinc-500 line-clamp-1">{msg.message}</p>
                    <div className="flex gap-2 text-[9px] text-zinc-600 pt-1">
                      <span>{msg.name} ({msg.email})</span>
                    </div>
                  </div>
                  <span className={`text-[8px] font-bold px-2 py-0.5 rounded-md uppercase shrink-0 ${
                    msg.is_read 
                      ? 'bg-zinc-800 text-zinc-500' 
                      : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                  }`}>
                    {msg.is_read ? 'Read' : 'New'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Gallery Posts */}
        <div className="lg:col-span-5 bg-zinc-900/20 border border-zinc-850 rounded-3xl p-6 space-y-5">
          <div className="flex justify-between items-center pb-4 border-b border-zinc-850">
            <h3 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
              <Compass className="w-4 h-4 text-purple-400" />
              Recent Shared Lookbooks
            </h3>
            <Link 
              href="/admin/gallery" 
              className="text-[10px] text-zinc-500 hover:text-purple-400 font-extrabold uppercase tracking-wide flex items-center gap-0.5"
            >
              Moderation
              <ChevronRight className="w-3 h-3" />
            </Link>
          </div>

          {recentPosts.length === 0 ? (
            <div className="text-center py-10 text-xs text-zinc-500 italic">
              No shared outfit posts yet.
            </div>
          ) : (
            <div className="space-y-4">
              {recentPosts.map((post: any) => {
                const date = new Date(post.created_at).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric'
                })
                return (
                  <div key={post.id} className="flex items-center justify-between gap-3 text-xs bg-zinc-950/40 border border-zinc-900 p-3 rounded-xl">
                    <div className="min-w-0">
                      <span className="font-bold text-zinc-300 truncate block">
                        {post.profiles?.full_name || 'Anonymous User'}
                      </span>
                      <span className="text-[9px] text-zinc-550 flex items-center gap-1.5 mt-0.5">
                        <Clock className="w-2.5 h-2.5" />
                        {date}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      {post.is_flagged && (
                        <span className="bg-rose-500/15 text-rose-400 text-[8px] font-black tracking-wider px-2 py-0.5 rounded-md uppercase">
                          Flagged
                        </span>
                      )}
                      <span className="bg-zinc-800 text-zinc-400 text-[9px] font-bold px-2 py-0.5 rounded-md">
                        {post.likes_count} Likes
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

      </div>

    </div>
  )
}

function BarChartIcon() {
  return (
    <svg className="w-8 h-8 text-indigo-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="20" x2="18" y2="10" />
      <line x1="12" y1="20" x2="12" y2="4" />
      <line x1="6" y1="20" x2="6" y2="14" />
    </svg>
  )
}
