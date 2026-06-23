'use client'

import { useState, useEffect } from 'react'
import { Compass, Trash2, Flag, Check, AlertTriangle, Loader2, User, Clock, ShieldAlert, Shirt, Footprints, Watch } from "lucide-react"

interface OutfitItem {
  type: 'top' | 'bottom' | 'shoes' | 'accessory'
  name: string
  brand: string
  price: number
  color: string
}

interface Outfit {
  occasion: string
  category: string
  budget_used: number
  items: OutfitItem[]
  style_notes: string
}

interface Profile {
  full_name: string | null
  avatar_url: string | null
  email: string | null
}

interface GalleryPost {
  id: string
  user_id: string
  outfit_id: string
  caption: string | null
  occasion_tag: string | null
  style_tag: string | null
  likes_count: number
  is_public: boolean
  is_flagged: boolean
  created_at: string
  profiles: Profile | null
  outfits: Outfit | null
}

export default function AdminGalleryPage() {
  const [posts, setPosts] = useState<GalleryPost[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchPosts()
  }, [])

  const fetchPosts = async () => {
    setIsLoading(true)
    setError(null)
    try {
      // Fetch posts (we can bypass the is_public constraint for admin, but for now we fetch feed)
      const res = await fetch('/api/gallery?show_flagged=true')
      if (!res.ok) throw new Error('Failed to fetch gallery posts')
      const data = await res.json()
      setPosts(data.posts || [])
    } catch (err: any) {
      console.error(err)
      setError(err.message || 'Failed to fetch posts.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleToggleFlag = async (postId: string, currentFlaggedState: boolean) => {
    try {
      const res = await fetch(`/api/admin/gallery/${postId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_flagged: !currentFlaggedState }),
      })

      if (!res.ok) throw new Error('Failed to update post flag status')
      
      setPosts(prev => prev.map(p => {
        if (p.id === postId) {
          return { ...p, is_flagged: !currentFlaggedState }
        }
        return p
      }))
    } catch (err: any) {
      alert(err.message || 'Error flagging post')
    }
  }

  const handleRemovePost = async (postId: string) => {
    if (!window.confirm('Are you sure you want to permanently remove this post from the public feed?')) return

    try {
      const res = await fetch(`/api/admin/gallery/${postId}`, {
        method: 'DELETE',
      })

      if (!res.ok) throw new Error('Failed to delete post')

      setPosts(prev => prev.filter(p => p.id !== postId))
    } catch (err: any) {
      alert(err.message || 'Error removing post')
    }
  }

  const getItemIcon = (type: string) => {
    switch (type) {
      case 'top':
        return <Shirt className="w-3.5 h-3.5 text-indigo-400" />
      case 'bottom':
        return <Shirt className="w-3.5 h-3.5 text-emerald-400 rotate-180" />
      case 'shoes':
        return <Footprints className="w-3.5 h-3.5 text-purple-400" />
      default:
        return <Watch className="w-3.5 h-3.5 text-amber-400" />
    }
  }

  return (
    <div className="p-8 space-y-8 max-w-6xl w-full mx-auto">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b border-zinc-900">
        <div>
          <h1 className="font-heading text-3xl font-black text-white flex items-center gap-2">
            <Compass className="w-8 h-8 text-indigo-400" />
            Gallery Moderation
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Moderate public lookbooks, flag inappropriate captions, or permanently remove posts.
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
          <p className="text-zinc-500 text-xs">Loading feed lookbooks...</p>
        </div>
      ) : posts.length === 0 ? (
        <div className="text-center py-16 bg-zinc-900/10 border border-dashed border-zinc-850 rounded-3xl">
          <Compass className="w-10 h-10 text-zinc-650 mx-auto mb-4" />
          <h3 className="text-sm font-bold text-zinc-300">No Shared Posts</h3>
          <p className="text-xs text-zinc-500 mt-1">There are no shared lookbooks in the feed currently.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post) => {
            const authorName = post.profiles?.full_name || 'Anonymous User'
            const cleanDate = new Date(post.created_at).toLocaleDateString(undefined, {
              month: 'short',
              day: 'numeric',
              year: 'numeric'
            })

            return (
              <div 
                key={post.id}
                className={`bg-zinc-900/30 border rounded-3xl p-5 flex flex-col justify-between relative transition-all ${
                  post.is_flagged 
                    ? 'border-rose-500/30 bg-rose-950/5' 
                    : 'border-zinc-850 hover:border-zinc-800'
                }`}
              >
                
                {/* Warning banner for flagged items */}
                {post.is_flagged && (
                  <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 text-[10px] font-bold py-1.5 px-3 rounded-xl flex items-center gap-1.5 mb-4">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    <span>This post is flagged and hidden from the public feed.</span>
                  </div>
                )}

                {/* Author Info */}
                <div className="flex items-center gap-2.5 mb-4">
                  <div className="w-8 h-8 rounded-full border border-zinc-850 bg-zinc-950 flex items-center justify-center overflow-hidden shrink-0">
                    {post.profiles?.avatar_url ? (
                      <img src={post.profiles.avatar_url} alt={authorName} className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-4 h-4 text-zinc-650" />
                    )}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-zinc-200">{authorName}</h4>
                    <span className="text-[9px] text-zinc-550 flex items-center gap-1.5 mt-0.5">
                      <Clock className="w-2.5 h-2.5" />
                      {cleanDate}
                    </span>
                  </div>
                </div>

                {/* Caption */}
                {post.caption && (
                  <p className="text-xs text-zinc-300 leading-relaxed italic mb-4">
                    "{post.caption}"
                  </p>
                )}

                {/* Outfit detail tags */}
                {post.outfits && (
                  <div className="bg-zinc-950/60 border border-zinc-850 rounded-2xl p-4 mb-4 space-y-3">
                    <span className="text-[9px] text-zinc-550 font-extrabold uppercase tracking-wide block">Lookbook items</span>
                    {post.outfits.items?.map((item, idx) => (
                      <div key={idx} className="flex gap-2 items-start text-[10px]">
                        <div className="w-6 h-6 rounded bg-zinc-900 border border-zinc-800 flex items-center justify-center shrink-0">
                          {getItemIcon(item.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between">
                            <span className="font-bold text-zinc-400 truncate">{item.name}</span>
                            <span className="text-zinc-600 shrink-0">${item.price}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Moderation Actions */}
                <div className="flex gap-2 pt-2 border-t border-zinc-850">
                  <button
                    onClick={() => handleToggleFlag(post.id, post.is_flagged)}
                    className={`flex-1 text-[10px] py-2 rounded-xl font-bold transition-colors ${
                      post.is_flagged 
                        ? 'bg-rose-500/10 text-rose-400 hover:bg-rose-500/20' 
                        : 'bg-zinc-850 text-zinc-400 hover:bg-zinc-800'
                    }`}
                  >
                    {post.is_flagged ? 'Unflag Post' : 'Flag Post'}
                  </button>
                  <button
                    onClick={() => handleRemovePost(post.id)}
                    className="px-3 py-2 rounded-xl bg-zinc-850 text-zinc-400 hover:bg-rose-950 hover:text-rose-400 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

              </div>
            )
          })}
        </div>
      )}

    </div>
  )
}
