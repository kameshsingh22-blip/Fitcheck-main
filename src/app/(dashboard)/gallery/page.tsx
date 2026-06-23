'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '@/components/layout/SessionProvider'
import { Heart, Search, Trash2, Compass, User, Calendar, Loader2, Shirt, Filter, DollarSign, Footprints, Watch, Tag, Clock, MessageSquare } from "lucide-react"

interface OutfitItem {
  type: 'top' | 'bottom' | 'shoes' | 'accessory'
  name: string
  brand: string
  price: number
  color: string
  description: string
}

interface Outfit {
  id: string
  occasion: string
  category: string
  budget_used: number
  items: OutfitItem[]
  style_notes: string
}

interface Profile {
  full_name: string | null
  avatar_url: string | null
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
  created_at: string
  profiles: Profile | null
  outfits: Outfit | null
  is_liked?: boolean
}

const OCCASIONS = ['Casual', 'Work', 'Date Night', 'Formal', 'Gym', 'Party']
const STYLES = ['Minimalist', 'Streetwear', 'Classic', 'Bohemian', 'Business']

export default function GalleryPage() {
  const { user } = useAuth()
  
  // Tab states
  const [activeTab, setActiveTab] = useState<'explore' | 'my-posts'>('explore')

  // Search & Filters states
  const [search, setSearch] = useState('')
  const [selectedOccasion, setSelectedOccasion] = useState('all')
  const [selectedStyle, setSelectedStyle] = useState('all')
  
  // Pagination & Loading states
  const [posts, setPosts] = useState<GalleryPost[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [nextCursor, setNextCursor] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  // Intersection Observer Ref
  const sentinelRef = useRef<HTMLDivElement | null>(null)

  // Fetch posts helper
  const fetchPosts = useCallback(async (isInitial = true, cursorToUse?: string | null) => {
    if (isInitial) {
      setIsLoading(true)
      setError(null)
    } else {
      setIsLoadingMore(true)
    }

    try {
      const url = new URL('/api/gallery', window.location.origin)
      if (selectedOccasion !== 'all') {
        url.searchParams.set('occasion', selectedOccasion)
      }
      if (selectedStyle !== 'all') {
        url.searchParams.set('style', selectedStyle)
      }
      if (search.trim()) {
        url.searchParams.set('search', search.trim())
      }
      if (activeTab === 'my-posts') {
        url.searchParams.set('my_posts', 'true')
      }
      if (cursorToUse) {
        url.searchParams.set('cursor', cursorToUse)
      }

      const res = await fetch(url.toString())
      if (!res.ok) throw new Error('Failed to load gallery feed')
      const data = await res.json()

      if (isInitial) {
        setPosts(data.posts || [])
      } else {
        setPosts((prev) => [...prev, ...(data.posts || [])])
      }
      setNextCursor(data.nextCursor || null)
    } catch (err: any) {
      console.error(err)
      setError(err.message || 'Something went wrong while fetching posts.')
    } finally {
      setIsLoading(false)
      setIsLoadingMore(false)
    }
  }, [selectedOccasion, selectedStyle, search, activeTab])

  // Initial load or filter change
  useEffect(() => {
    fetchPosts(true)
  }, [fetchPosts])

  // Infinite Scroll Trigger
  useEffect(() => {
    if (!sentinelRef.current || !nextCursor || isLoadingMore || isLoading) return

    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        fetchPosts(false, nextCursor)
      }
    }, {
      rootMargin: '100px',
      threshold: 0.1
    })

    observer.observe(sentinelRef.current)

    return () => {
      observer.disconnect()
    }
  }, [sentinelRef.current, nextCursor, isLoadingMore, isLoading, fetchPosts])

  // Likes toggle with optimistic UI updates
  const handleToggleLike = async (postId: string) => {
    if (!user) {
      alert('Please log in to like posts!')
      return
    }

    // Find the post and capture previous state for rollbacks
    const previousPosts = [...posts]
    setPosts(prevPosts => prevPosts.map(p => {
      if (p.id === postId) {
        const isLiked = p.is_liked
        return {
          ...p,
          is_liked: !isLiked,
          likes_count: isLiked ? Math.max(0, p.likes_count - 1) : p.likes_count + 1
        }
      }
      return p
    }))

    try {
      const res = await fetch(`/api/gallery/${postId}/like`, {
        method: 'POST'
      })
      if (!res.ok) throw new Error('Failed to toggle like')
      const data = await res.json()

      // Synchronize final liked count returned from DB
      setPosts(prevPosts => prevPosts.map(p => {
        if (p.id === postId) {
          return {
            ...p,
            is_liked: data.liked,
            likes_count: data.likes_count
          }
        }
        return p
      }))
    } catch (err) {
      console.error(err)
      // Rollback to previous posts state
      setPosts(previousPosts)
    }
  }

  // Deletion logic
  const handleDeletePost = async (postId: string) => {
    if (!window.confirm('Are you sure you want to delete this shared post?')) return

    const prevPosts = [...posts]
    setPosts(prev => prev.filter(p => p.id !== postId))

    try {
      const res = await fetch(`/api/gallery/${postId}`, {
        method: 'DELETE'
      })
      if (!res.ok) throw new Error('Failed to delete post')
    } catch (err) {
      console.error(err)
      alert('Failed to delete post')
      setPosts(prevPosts)
    }
  }

  // Render item icons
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
    <div className="flex-1 min-h-screen bg-zinc-950 text-zinc-50 font-sans py-12 px-6 relative overflow-x-hidden">
      
      {/* Decorative Blur Backgrounds */}
      <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-indigo-500/5 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-purple-500/5 rounded-full blur-[150px] pointer-events-none" />

      <div className="max-w-6xl mx-auto space-y-8 relative">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b border-zinc-900">
          <div>
            <h1 className="font-heading text-3xl font-black text-white flex items-center gap-2">
              <Compass className="w-8 h-8 text-indigo-400" />
              Community Outfits Feed
            </h1>
            <p className="text-sm text-zinc-400 mt-1">
              Browse coordinates shared by fashion-forward minds or publish your own recommendations.
            </p>
          </div>

          {/* tab control */}
          {user && (
            <div className="flex bg-zinc-900/60 border border-zinc-800/80 p-1 rounded-xl shrink-0">
              <button
                onClick={() => setActiveTab('explore')}
                className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all ${
                  activeTab === 'explore'
                    ? 'bg-zinc-800 text-white shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Compass className="w-3.5 h-3.5" />
                Explore Feed
              </button>
              <button
                onClick={() => setActiveTab('my-posts')}
                className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all ${
                  activeTab === 'my-posts'
                    ? 'bg-zinc-800 text-white shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <User className="w-3.5 h-3.5" />
                My Shared ({posts.filter(p => p.user_id === user.id).length || 0})
              </button>
            </div>
          )}
        </div>

        {/* Search & Filter controls */}
        <div className="flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center bg-zinc-900/20 border border-zinc-850 rounded-2xl p-4">
          
          {/* Search bar */}
          <div className="flex-1 relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <input
              type="text"
              placeholder="Search captions, occasions or style tags..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-850 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
            />
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 bg-zinc-950 border border-zinc-850 rounded-xl px-3 py-2 text-xs text-zinc-400">
              <Filter className="w-3.5 h-3.5 text-zinc-500" />
              <select
                value={selectedStyle}
                onChange={(e) => setSelectedStyle(e.target.value)}
                className="bg-transparent border-0 outline-none text-zinc-300 pr-4 focus:ring-0 text-[11px]"
              >
                <option value="all" className="bg-zinc-950">All Styles</option>
                {STYLES.map(s => (
                  <option key={s} value={s} className="bg-zinc-950">{s}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Occasion filter chips */}
        <div className="flex overflow-x-auto gap-2 pb-1 scrollbar-none">
          <button
            onClick={() => setSelectedOccasion('all')}
            className={`px-4.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-all ${
              selectedOccasion === 'all'
                ? 'bg-indigo-600 border-indigo-500 text-white shadow-md'
                : 'bg-zinc-900/40 border-zinc-850 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700'
            }`}
          >
            All Occasions
          </button>
          {OCCASIONS.map((occ) => (
            <button
              key={occ}
              onClick={() => setSelectedOccasion(occ)}
              className={`px-4.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-all ${
                selectedOccasion === occ
                  ? 'bg-indigo-600 border-indigo-500 text-white shadow-md'
                  : 'bg-zinc-900/40 border-zinc-850 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700'
              }`}
            >
              {occ}
            </button>
          ))}
        </div>

        {/* Error notification */}
        {error && (
          <div className="p-4 bg-rose-500/10 border border-rose-500/25 text-rose-400 text-xs rounded-2xl">
            {error}
          </div>
        )}

        {/* Main Grid: Masonry Layout using CSS Columns */}
        <div>
          {isLoading && posts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 gap-3">
              <Loader2 className="w-8 h-8 animate-spin text-indigo-400" />
              <p className="text-zinc-500 text-sm">Loading community lookbooks...</p>
            </div>
          ) : posts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 bg-zinc-900/10 border border-dashed border-zinc-850 rounded-3xl text-center px-6">
              <Compass className="w-12 h-12 text-zinc-650 mb-4" />
              <h3 className="font-heading text-lg font-bold text-zinc-300">No Posts Found</h3>
              <p className="text-xs text-zinc-500 max-w-sm mt-1">
                Try resetting your tags, query filters, or be the first to share an outfit lookbook from your generator!
              </p>
            </div>
          ) : (
            <div className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6">
              {posts.map((post) => {
                const authorName = post.profiles?.full_name || 'Anonymous Stylist'
                const authorAvatar = post.profiles?.avatar_url
                const cleanDate = new Date(post.created_at).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric'
                })

                return (
                  <div
                    key={post.id}
                    className="break-inside-avoid bg-zinc-900/30 border border-zinc-850 rounded-3xl p-5 hover:border-zinc-700 transition-all flex flex-col justify-between relative group shadow-sm mb-6"
                  >
                    
                    {/* Header: Author + Meta */}
                    <div className="flex justify-between items-center mb-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full border border-zinc-800 bg-zinc-900 flex items-center justify-center overflow-hidden shrink-0">
                          {authorAvatar ? (
                            <img src={authorAvatar} alt={authorName} className="w-full h-full object-cover" />
                          ) : (
                            <User className="w-4 h-4 text-zinc-550" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-xs font-bold text-zinc-200 truncate">{authorName}</h4>
                          <span className="text-[9px] text-zinc-550 flex items-center gap-1.5 mt-0.5">
                            <Clock className="w-2.5 h-2.5" />
                            {cleanDate}
                          </span>
                        </div>
                      </div>

                      {/* Occasion / Style tags */}
                      <div className="flex gap-1">
                        {post.occasion_tag && (
                          <span className="bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-[8px] font-bold tracking-wider px-2 py-0.5 rounded-md uppercase">
                            {post.occasion_tag}
                          </span>
                        )}
                        {post.style_tag && (
                          <span className="bg-purple-500/10 border border-purple-500/20 text-purple-300 text-[8px] font-bold tracking-wider px-2 py-0.5 rounded-md uppercase">
                            {post.style_tag}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Outfit details preview */}
                    {post.outfits && (
                      <div className="bg-zinc-950/60 border border-zinc-850 rounded-2xl p-4 mb-4">
                        <div className="space-y-3">
                          {post.outfits.items?.map((item, index) => (
                            <div key={index} className="flex gap-2.5 items-start text-[11px]">
                              <div className="w-6.5 h-6.5 rounded-md bg-zinc-900 border border-zinc-800 flex items-center justify-center shrink-0">
                                {getItemIcon(item.type)}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex justify-between gap-1.5">
                                  <span className="font-bold text-zinc-350 truncate">{item.name}</span>
                                  <span className="text-zinc-500 font-semibold shrink-0">₹{item.price}</span>
                                </div>
                                <div className="text-[9px] text-zinc-550 mt-0.5">
                                  {item.brand} • {item.color}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Cost & Note Summary */}
                        <div className="mt-4 pt-3 border-t border-zinc-850/60 flex justify-between items-center text-[10px] text-zinc-500">
                          <span>Total Budget: <strong className="text-indigo-400 font-bold">₹{post.outfits.budget_used}</strong></span>
                        </div>
                      </div>
                    )}

                    {/* Caption */}
                    {post.caption && (
                      <div className="mb-4">
                        <p className="text-xs text-zinc-300 leading-relaxed italic">
                          "{post.caption}"
                        </p>
                      </div>
                    )}

                    {/* Footer Actions (Likes count + delete if owner) */}
                    <div className="flex items-center justify-between border-t border-zinc-900 pt-3.5 mt-2.5">
                      
                      {/* Likes count & Heart Toggle */}
                      <button
                        onClick={() => handleToggleLike(post.id)}
                        className={`flex items-center gap-1.5 py-1.5 px-3 rounded-xl border text-xs font-semibold transition-all ${
                          post.is_liked
                            ? 'bg-rose-500/10 border-rose-500/20 text-rose-500'
                            : 'bg-zinc-950/40 border-zinc-850 text-zinc-450 hover:text-white hover:border-zinc-750'
                        }`}
                      >
                        <motion.span
                          animate={{ scale: post.is_liked ? [1, 1.4, 1] : 1 }}
                          transition={{ type: 'spring', stiffness: 200, damping: 12 }}
                          className="flex items-center"
                        >
                          <Heart className={`w-3.5 h-3.5 ${post.is_liked ? 'fill-current' : ''}`} />
                        </motion.span>
                        <span>{post.likes_count}</span>
                      </button>

                      {/* Delete option */}
                      {user && post.user_id === user.id && (
                        <button
                          onClick={() => handleDeletePost(post.id)}
                          className="p-2 bg-rose-500/10 hover:bg-rose-500 border border-rose-500/20 hover:border-rose-500 text-rose-400 hover:text-white transition-all rounded-xl"
                          title="Delete Shared Post"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Load More Trigger sentinel */}
        {nextCursor && !isLoadingMore && (
          <div ref={sentinelRef} className="h-10 flex items-center justify-center">
            <Loader2 className="w-5 h-5 animate-spin text-zinc-650" />
          </div>
        )}

        {/* loading more state */}
        {isLoadingMore && (
          <div className="flex items-center justify-center py-4">
            <Loader2 className="w-5 h-5 animate-spin text-indigo-400" />
            <span className="text-xs text-zinc-500 ml-2">Loading more posts...</span>
          </div>
        )}

      </div>
    </div>
  )
}
