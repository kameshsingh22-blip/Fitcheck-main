'use client'

import { useState, useEffect } from 'react'
import { Heart, Trash2, Check, Clock, Loader2, User, ShieldAlert, Star } from "lucide-react"

interface Profile {
  full_name: string | null
  avatar_url: string | null
}

interface Testimonial {
  id: string
  user_id: string
  content: string
  rating: number
  is_approved: boolean
  created_at: string
  profiles: Profile | null
}

export default function AdminTestimonialsPage() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchTestimonials()
  }, [])

  const fetchTestimonials = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const { createClient } = await import('@/lib/supabase/client')
      const supabase = createClient()
      const { data, error } = await supabase
        .from('testimonials')
        .select(`
          *,
          profiles (
            full_name,
            avatar_url
          )
        `)
        .eq('is_approved', false)
        .order('created_at', { ascending: false })

      if (error) throw error
      setTestimonials(data || [])
    } catch (err: any) {
      console.error(err)
      setError(err.message || 'Failed to fetch testimonials.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleApprove = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/testimonials/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_approved: true }),
      })

      if (!res.ok) throw new Error('Failed to approve testimonial')

      setTestimonials(prev => prev.filter(t => t.id !== id))
    } catch (err: any) {
      alert(err.message || 'Error approving testimonial')
    }
  }

  const handleReject = async (id: string) => {
    if (!window.confirm('Are you sure you want to reject and delete this testimonial?')) return

    try {
      const res = await fetch(`/api/admin/testimonials/${id}`, {
        method: 'DELETE',
      })

      if (!res.ok) throw new Error('Failed to delete testimonial')

      setTestimonials(prev => prev.filter(t => t.id !== id))
    } catch (err: any) {
      alert(err.message || 'Error rejecting testimonial')
    }
  }

  return (
    <div className="p-8 space-y-8 max-w-6xl w-full mx-auto">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b border-zinc-900">
        <div>
          <h1 className="font-heading text-3xl font-black text-white flex items-center gap-2">
            <Heart className="w-8 h-8 text-indigo-400" />
            Pending Testimonials
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Approve user reviews to display on the landing page or reject/delete submissions.
          </p>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/25 text-rose-400 text-xs rounded-2xl flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-400" />
          <p className="text-zinc-500 text-xs">Loading pending reviews...</p>
        </div>
      ) : testimonials.length === 0 ? (
        <div className="text-center py-16 bg-zinc-900/10 border border-dashed border-zinc-850 rounded-3xl">
          <Heart className="w-10 h-10 text-zinc-650 mx-auto mb-4" />
          <h3 className="text-sm font-bold text-zinc-300">No Pending Testimonials</h3>
          <p className="text-xs text-zinc-500 mt-1">All submitted user reviews have been processed or approved.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonials.map((test) => {
            const authorName = test.profiles?.full_name || 'Anonymous Member'
            const date = new Date(test.created_at).toLocaleDateString(undefined, {
              month: 'short',
              day: 'numeric',
              year: 'numeric'
            })

            return (
              <div 
                key={test.id}
                className="bg-zinc-900/30 border border-zinc-850 rounded-3xl p-5 flex flex-col justify-between relative group hover:border-zinc-800 transition-all shadow-sm"
              >
                <div>
                  {/* Rating Stars */}
                  <div className="flex gap-1.5 mb-3.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star 
                        key={s} 
                        className={`w-3.5 h-3.5 ${
                          s <= test.rating 
                            ? 'text-amber-400 fill-amber-400' 
                            : 'text-zinc-700'
                        }`} 
                      />
                    ))}
                  </div>

                  {/* Testimonial body */}
                  <p className="text-xs text-zinc-300 leading-relaxed italic mb-5">
                    "{test.content}"
                  </p>
                </div>

                <div className="space-y-4 pt-4 border-t border-zinc-900">
                  {/* Author info */}
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-full border border-zinc-850 bg-zinc-950 flex items-center justify-center overflow-hidden shrink-0">
                      {test.profiles?.avatar_url ? (
                        <img src={test.profiles.avatar_url} alt={authorName} className="w-full h-full object-cover" />
                      ) : (
                        <User className="w-4 h-4 text-zinc-650" />
                      )}
                    </div>
                    <div>
                      <h4 className="text-[11px] font-bold text-zinc-350">{authorName}</h4>
                      <span className="text-[9px] text-zinc-600 flex items-center gap-1 mt-0.5">
                        <Clock className="w-2.5 h-2.5" />
                        {date}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleApprove(test.id)}
                      className="flex-1 flex justify-center items-center gap-1 py-2 px-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-emerald-500/5"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Approve
                    </button>

                    <button
                      onClick={() => handleReject(test.id)}
                      className="flex-1 flex justify-center items-center gap-1 py-2 px-3 bg-rose-500/10 hover:bg-rose-500 border border-rose-500/20 hover:border-rose-500 text-rose-400 hover:text-white rounded-xl text-xs font-bold transition-all"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Reject
                    </button>
                  </div>
                </div>

              </div>
            )
          })}
        </div>
      )}

    </div>
  )
}
