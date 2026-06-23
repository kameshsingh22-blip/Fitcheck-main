import { createClient } from '@/lib/supabase/server'
import { Users, Search, ChevronLeft, ChevronRight, Clock, Shirt, Mail, User as UserIcon, ShieldAlert } from "lucide-react"
import Link from 'next/link'

export const dynamic = 'force-dynamic'

interface PageProps {
  searchParams: Promise<{
    search?: string
    page?: string
  }>
}

export default async function AdminUsersPage({ searchParams }: PageProps) {
  const { search = '', page = '1' } = await searchParams
  const pageNum = parseInt(page) || 1
  const pageSize = 10
  const from = (pageNum - 1) * pageSize
  const to = from + pageSize - 1

  const supabase = await createClient()

  // Query profiles joining outfits count and total count
  let query = supabase
    .from('profiles')
    .select('*, outfits(count)', { count: 'exact' })

  if (search.trim()) {
    query = query.or(`full_name.ilike.%${search}%,email.ilike.%${search}%`)
  }

  query = query.order('created_at', { ascending: false }).range(from, to)

  const { data: profiles, count = 0, error } = await query

  const totalPages = Math.ceil((count || 0) / pageSize)
  const results = profiles || []

  return (
    <div className="p-8 space-y-8 max-w-6xl w-full mx-auto">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b border-zinc-900">
        <div>
          <h1 className="font-heading text-3xl font-black text-white flex items-center gap-2">
            <Users className="w-8 h-8 text-indigo-400" />
            Registered Members
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Browse profile metrics, registrations, and coordinate generation tallies.
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-zinc-900/20 border border-zinc-850 rounded-2xl p-4 flex items-center">
        <form action="/admin/users" method="GET" className="flex-1 flex gap-2">
          <div className="flex-1 relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <input
              type="text"
              name="search"
              defaultValue={search}
              placeholder="Search users by name or email address..."
              className="w-full bg-zinc-950 border border-zinc-850 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all"
            />
          </div>
          <button
            type="submit"
            className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold py-2.5 px-6 rounded-xl transition-all shadow-md shrink-0"
          >
            Filter
          </button>
        </form>
      </div>

      {/* Error View */}
      {error && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/25 text-rose-400 text-xs rounded-2xl flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>Error loading profiles: {error.message}</span>
        </div>
      )}

      {/* Users Table */}
      {!error && (
        <div className="bg-zinc-900/20 border border-zinc-850 rounded-3xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-zinc-850 bg-zinc-900/40 text-zinc-400 font-semibold">
                  <th className="p-4 font-bold tracking-wider uppercase text-[9px]">Member</th>
                  <th className="p-4 font-bold tracking-wider uppercase text-[9px]">Email</th>
                  <th className="p-4 font-bold tracking-wider uppercase text-[9px]">Joined Date</th>
                  <th className="p-4 font-bold tracking-wider uppercase text-[9px] text-center">Outfits</th>
                  <th className="p-4 font-bold tracking-wider uppercase text-[9px] text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900/80">
                {results.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-zinc-500 italic">
                      No matching registered members found.
                    </td>
                  </tr>
                ) : (
                  results.map((profile: any) => {
                    const name = profile.full_name || 'Anonymous User'
                    const email = profile.email || 'No email'
                    const date = new Date(profile.created_at).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    })
                    const outfitsCount = profile.outfits?.[0]?.count || 0

                    return (
                      <tr key={profile.id} className="hover:bg-zinc-900/20 transition-all">
                        {/* Member Name + Avatar */}
                        <td className="p-4 flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full border border-zinc-800 bg-zinc-950 flex items-center justify-center overflow-hidden shrink-0">
                            {profile.avatar_url ? (
                              <img src={profile.avatar_url} alt={name} className="w-full h-full object-cover" />
                            ) : (
                              <UserIcon className="w-4 h-4 text-zinc-650" />
                            )}
                          </div>
                          <span className="font-bold text-zinc-200">{name}</span>
                        </td>
                        {/* Email */}
                        <td className="p-4 text-zinc-400">
                          <span className="flex items-center gap-1.5">
                            <Mail className="w-3.5 h-3.5 text-zinc-655" />
                            {email}
                          </span>
                        </td>
                        {/* Joined Date */}
                        <td className="p-4 text-zinc-400">
                          <span className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-zinc-655" />
                            {date}
                          </span>
                        </td>
                        {/* Outfits Count */}
                        <td className="p-4 text-center">
                          <span className="inline-flex items-center gap-1 bg-zinc-950/80 border border-zinc-850 px-2.5 py-1 rounded-lg text-indigo-400 font-bold">
                            <Shirt className="w-3.5 h-3.5" />
                            {outfitsCount}
                          </span>
                        </td>
                        {/* Status Role Badge */}
                        <td className="p-4 text-center">
                          <span className={`inline-block text-[8px] font-black tracking-widest px-2 py-0.5 rounded-md uppercase ${
                            profile.is_admin 
                              ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/25' 
                              : 'bg-zinc-950/60 text-zinc-500 border border-zinc-850'
                          }`}>
                            {profile.is_admin ? 'Admin' : 'Member'}
                          </span>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination controls */}
          {totalPages > 1 && (
            <div className="p-4 border-t border-zinc-900/60 flex items-center justify-between text-xs text-zinc-500 bg-zinc-900/10">
              <span>
                Page <strong className="text-zinc-350">{pageNum}</strong> of <strong className="text-zinc-350">{totalPages}</strong> ({count} members)
              </span>
              <div className="flex gap-1.5">
                <Link
                  href={`/admin/users?search=${search}&page=${Math.max(1, pageNum - 1)}`}
                  className={`p-2 rounded-lg border border-zinc-850 bg-zinc-950/50 hover:text-white hover:border-zinc-700 transition-all ${
                    pageNum === 1 ? 'pointer-events-none opacity-40' : ''
                  }`}
                >
                  <ChevronLeft className="w-4 h-4" />
                </Link>
                <Link
                  href={`/admin/users?search=${search}&page=${Math.min(totalPages, pageNum + 1)}`}
                  className={`p-2 rounded-lg border border-zinc-850 bg-zinc-950/50 hover:text-white hover:border-zinc-700 transition-all ${
                    pageNum === totalPages ? 'pointer-events-none opacity-40' : ''
                  }`}
                >
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          )}

        </div>
      )}

    </div>
  )
}
