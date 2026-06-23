'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { useAuth } from '@/components/layout/SessionProvider'
import { createClient } from '@/lib/supabase/client'
import { useOutfitGenerator } from '@/hooks/useOutfitGenerator'
import { Shirt, Heart, DollarSign, Grid, Loader2, Sliders, Compass, User, CheckCircle2, Calendar, AlertCircle, X, Bookmark } from "lucide-react"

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
  name?: string
  created_at: string
}

const OCCASIONS = ['Casual', 'Work', 'Date Night', 'Formal', 'Gym', 'Party']
const CATEGORIES = ['Minimalist', 'Streetwear', 'Classic', 'Bohemian', 'Business']

export default function OutfitsPage() {
  const { user } = useAuth()
  const supabase = createClient()

  // Navigation states
  const [activeTab, setActiveTab] = useState<'generate' | 'saved'>('generate')
  
  // Filter settings
  const [occasion, setOccasion] = useState(OCCASIONS[0])
  const [category, setCategory] = useState(CATEGORIES[0])
  const [budget, setBudget] = useState(200)

  // Data states
  const { outfits: generatedOutfits, isLoading, error, generate } = useOutfitGenerator()
  const [savedOutfits, setSavedOutfits] = useState<Outfit[]>([])
  const [savedOutfitIds, setSavedOutfitIds] = useState<string[]>([])
  const [isSavedLoading, setIsSavedLoading] = useState(false)

  // Sharing states
  const [sharingOutfit, setSharingOutfit] = useState<Outfit | null>(null)
  const [shareCaption, setShareCaption] = useState('')
  const [shareOccasion, setShareOccasion] = useState('')
  const [shareStyle, setShareStyle] = useState('')
  const [isSharingLoading, setIsSharingLoading] = useState(false)
  const [shareSuccess, setShareSuccess] = useState(false)

  const handleShareClick = (outfit: Outfit) => {
    setSharingOutfit(outfit)
    setShareCaption('')
    setShareOccasion(outfit.occasion)
    setShareStyle(outfit.category)
    setShareSuccess(false)
  }

  const handleShareSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!sharingOutfit || !shareCaption.trim()) return

    setIsSharingLoading(true)
    try {
      const res = await fetch('/api/gallery', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          outfit_id: sharingOutfit.id,
          caption: shareCaption,
          occasion_tag: shareOccasion,
          style_tag: shareStyle,
          is_public: true
        }),
      })

      if (!res.ok) {
        throw new Error('Failed to share outfit')
      }

      setShareSuccess(true)
    } catch (err) {
      console.error(err)
      alert('Failed to share outfit to community gallery.')
    } finally {
      setIsSharingLoading(false)
    }
  }

  // Fetch saved outfits on load and tab change
  useEffect(() => {
    if (user) {
      loadSavedOutfits()
    }
  }, [user, activeTab])

  const loadSavedOutfits = async () => {
    if (!user) return
    setIsSavedLoading(true)
    try {
      const { data, error } = await supabase
        .from('saved_outfits')
        .select('outfit_id, outfits (*)')
        .eq('user_id', user.id)

      if (error) throw error

      if (data) {
        const ids = data.map((d: any) => d.outfit_id)
        const items = data.map((d: any) => d.outfits).filter(Boolean)
        setSavedOutfitIds(ids)
        setSavedOutfits(items)
      }
    } catch (err: any) {
      console.error('Error fetching saved outfits:', err)
    } finally {
      setIsSavedLoading(false)
    }
  }

  const handleGenerate = async () => {
    if (!user) return
    generate(occasion, category, budget).catch(() => {})
  }

  const toggleSaveOutfit = async (outfit: Outfit) => {
    if (!user) return
    const isSaved = savedOutfitIds.includes(outfit.id)

    try {
      if (isSaved) {
        // Unsave: Delete entry from saved_outfits
        const { error } = await supabase
          .from('saved_outfits')
          .delete()
          .eq('outfit_id', outfit.id)
          .eq('user_id', user.id)

        if (error) throw error
        setSavedOutfitIds(prev => prev.filter(id => id !== outfit.id))
        setSavedOutfits(prev => prev.filter(o => o.id !== outfit.id))
      } else {
        // Save: Insert entry into saved_outfits
        const { error } = await supabase
          .from('saved_outfits')
          .insert({
            user_id: user.id,
            outfit_id: outfit.id
          })

        if (error) throw error
        setSavedOutfitIds(prev => [...prev, outfit.id])
        setSavedOutfits(prev => [...prev, outfit])
      }
    } catch (err: any) {
      console.error('Error saving/unsaving outfit:', err)
    }
  }

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 100 } }
  }

  return (
    <div className="flex-1 min-h-screen bg-zinc-950 text-zinc-50 font-sans py-12 px-6 relative">
      
      {/* Decorative Glow */}
      <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-indigo-500/5 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-purple-500/5 rounded-full blur-[150px] pointer-events-none" />

      <div className="max-w-6xl mx-auto space-y-8 relative">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b border-zinc-900">
          <div>
            <h1 className="font-heading text-3xl font-black text-white flex items-center gap-2">
              <Compass className="w-8 h-8 text-indigo-400" />
              Smart Outfit Generator
            </h1>
            <p className="text-sm text-zinc-400 mt-1">
              Create complete outfits coordinated by AI that match your style goals and budget.
            </p>
          </div>

          {/* Navigation Tabs */}
          <div className="flex bg-zinc-900/60 border border-zinc-800/80 p-1 rounded-xl shrink-0">
            <button
              onClick={() => setActiveTab('generate')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all ${
                activeTab === 'generate'
                  ? 'bg-zinc-800 text-white shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Shirt className="w-3.5 h-3.5" />
              Generator
            </button>
            <button
              onClick={() => setActiveTab('saved')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all ${
                activeTab === 'saved'
                  ? 'bg-zinc-800 text-white shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Heart className="w-3.5 h-3.5" />
              Saved Outfits ({savedOutfitIds.length})
            </button>
          </div>
        </div>

        {/* Tab 1: Generate View */}
        {activeTab === 'generate' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Filter Panel */}
            <div className="lg:col-span-4 bg-zinc-900/40 border border-zinc-800/80 rounded-3xl p-6 backdrop-blur-md shadow-2xl">
              <h3 className="text-sm font-bold text-zinc-100 flex items-center gap-2 pb-4 border-b border-zinc-850 mb-5">
                <Sliders className="w-4 h-4 text-indigo-400" />
                Styling Parameters
              </h3>

              <div className="space-y-5">
                {/* Occasion */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-400">Occasion</label>
                  <select
                    value={occasion}
                    onChange={(e) => setOccasion(e.target.value)}
                    className="w-full bg-zinc-950/60 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all"
                  >
                    {OCCASIONS.map((occ) => (
                      <option key={occ} value={occ} className="bg-zinc-950">{occ}</option>
                    ))}
                  </select>
                </div>

                {/* Style Category */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-400">Style Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-zinc-950/60 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat} className="bg-zinc-950">{cat}</option>
                    ))}
                  </select>
                </div>

                {/* Budget Slider and Input */}
                <div className="space-y-3">
                  <div className="flex justify-between text-xs items-center">
                    <label className="font-semibold text-zinc-400">Max Outfit Budget</label>
                    <div className="flex items-center gap-1.5">
                      <span className="text-zinc-500 font-bold">₹</span>
                      <input 
                        type="number"
                        min="0"
                        value={budget || ''}
                        onChange={(e) => setBudget(parseInt(e.target.value) || 0)}
                        className="w-20 bg-zinc-950/60 border border-zinc-800 rounded-lg px-2 py-1 text-indigo-400 font-bold focus:outline-none focus:ring-1 focus:ring-indigo-500 text-right transition-all"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <input
                      type="range"
                      min="50"
                      max="1000"
                      step="25"
                      value={budget}
                      onChange={(e) => setBudget(parseInt(e.target.value))}
                      className="w-full accent-indigo-500 bg-zinc-950 h-1.5 rounded"
                    />
                    <div className="flex justify-between text-[10px] text-zinc-550">
                      <span>₹50</span>
                      <span>₹1000+</span>
                    </div>
                  </div>
                </div>

                {error && (
                  <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-3 flex flex-col gap-2 text-xs text-rose-300">
                    <div className="flex items-start gap-2.5">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{error}</span>
                    </div>
                    {error.toLowerCase().includes('onboarding') && (
                      <Link href="/onboarding" className="mt-1 self-start bg-rose-500/20 border border-rose-500/30 hover:bg-rose-500/30 text-rose-300 font-bold px-3 py-1.5 rounded-lg text-[10px] transition-colors">
                        Go to Onboarding
                      </Link>
                    )}
                  </div>
                )}

                {/* Action button */}
                <button
                  onClick={handleGenerate}
                  disabled={isLoading}
                  className="w-full flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs shadow-lg shadow-indigo-500/10 hover:scale-[1.01] active:scale-[0.99] transition-all disabled:opacity-50 disabled:pointer-events-none"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Creating Outfits...
                    </>
                  ) : (
                    <>
                      Generate Outfits
                      <Shirt className="w-4 h-4" />
                    </>
                  )}
                </button>

              </div>
            </div>

            {/* Recommendations Grid */}
            <div className="lg:col-span-8">
              
              {/* Loading Skeleton */}
              {isLoading && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="bg-zinc-900/20 border border-zinc-850 rounded-3xl p-6 space-y-4 animate-pulse">
                      <div className="h-4 bg-zinc-800 rounded w-2/3" />
                      <div className="h-3 bg-zinc-800 rounded w-1/2" />
                      <div className="space-y-2.5 pt-2">
                        {[1, 2, 3, 4].map((j) => (
                          <div key={j} className="flex gap-3 items-center">
                            <div className="w-8 h-8 rounded-lg bg-zinc-800" />
                            <div className="flex-1 space-y-1.5">
                              <div className="h-3 bg-zinc-800 rounded w-3/4" />
                              <div className="h-2 bg-zinc-850 rounded w-1/2" />
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="h-10 bg-zinc-850 rounded-xl mt-4" />
                    </div>
                  ))}
                </div>
              )}

              {/* Empty state */}
              {!isLoading && generatedOutfits.length === 0 && (
                <div className="flex flex-col items-center justify-center py-20 bg-zinc-900/10 border border-dashed border-zinc-850 rounded-3xl text-center px-6">
                  <Shirt className="w-10 h-10 text-zinc-655 mb-4" />
                  <h3 className="font-heading text-lg font-bold text-zinc-300">No Outfits Recommended Yet</h3>
                  <p className="text-xs text-zinc-500 max-w-sm mt-1 mb-6">
                    Set your coordinates and click Generate to ask Groq for a personalized 5-outfit lookbook.
                  </p>
                  <button
                    onClick={handleGenerate}
                    className="rounded-xl border border-zinc-800 bg-zinc-900 px-5 py-2 text-xs font-semibold text-zinc-300 hover:text-white transition-all"
                  >
                    Scout Outfits
                  </button>
                </div>
              )}

              {/* Recommendations list */}
              {!isLoading && generatedOutfits.length > 0 && (
                <motion.div
                  variants={containerVariants}
                  initial="hidden"
                  animate="show"
                  className="grid grid-cols-1 md:grid-cols-2 gap-6"
                >
                  {generatedOutfits.map((outfit) => {
                    const isSaved = savedOutfitIds.includes(outfit.id)
                    return (
                      <motion.div
                        key={outfit.id}
                        variants={itemVariants}
                        className="bg-zinc-900/40 border border-zinc-800/80 rounded-3xl p-6 flex flex-col justify-between hover:border-zinc-700 transition-all relative group"
                      >
                        <div>
                          {/* Card header */}
                          <div className="flex justify-between items-start gap-4 mb-4">
                            <div>
                              <h4 className="font-heading font-black text-base text-white group-hover:text-indigo-400 transition-colors">
                                {outfit.name || `${category} Style Outfit`}
                              </h4>
                              <span className="text-[10px] text-zinc-500 font-semibold block mt-0.5">
                                {outfit.occasion} — {category}
                              </span>
                            </div>
                            
                            {/* Save heart button */}
                            <button
                              onClick={() => toggleSaveOutfit(outfit)}
                              className={`p-2 rounded-xl border transition-all ${
                                isSaved
                                  ? 'bg-rose-500/10 border-rose-500/30 text-rose-500'
                                  : 'bg-zinc-950/40 border-zinc-850 text-zinc-450 hover:text-white hover:border-zinc-700'
                              }`}
                            >
                              <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                            </button>
                          </div>

                          {/* Item breakdown */}
                          <div className="space-y-3 pt-2">
                            {outfit.items.map((item, index) => (
                              <div key={index} className="flex gap-3 items-start text-xs">
                                <div className="w-8 h-8 rounded-lg bg-zinc-950 border border-zinc-850 flex items-center justify-center shrink-0 text-zinc-400 font-semibold">
                                  {item.type[0].toUpperCase()}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex justify-between gap-2">
                                    <span className="font-bold text-zinc-200 truncate">{item.name}</span>
                                    <span className="text-indigo-400 font-semibold shrink-0">₹{item.price}</span>
                                  </div>
                                  <div className="flex items-center gap-1.5 text-[10px] text-zinc-550 mt-0.5">
                                    <span className="font-medium">{item.brand}</span>
                                    <span>•</span>
                                    <div className="flex items-center gap-1">
                                      <span className="w-2 h-2 rounded-full border border-white/5" style={{ backgroundColor: item.color }} />
                                      <span>{item.color}</span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Style notes */}
                        <div className="mt-6 pt-4 border-t border-zinc-850/80">
                          <p className="text-[11px] leading-relaxed text-zinc-450 italic">
                            {outfit.style_notes}
                          </p>
                          <div className="flex justify-between items-center mt-3 text-[10px] text-zinc-500">
                            <span>Sum: <strong className="text-zinc-400">₹{outfit.budget_used}</strong></span>
                            <span className="text-zinc-600">Generated via Groq</span>
                          </div>
                        </div>

                      </motion.div>
                    )
                  })}
                </motion.div>
              )}

            </div>
          </div>
        )}

        {/* Tab 2: Saved Outfits View */}
        {activeTab === 'saved' && (
          <div>
            {isSavedLoading ? (
              <div className="flex flex-col items-center justify-center py-20 text-sm text-zinc-400 gap-3">
                <Loader2 className="w-6 h-6 animate-spin text-indigo-400" />
                <span>Fetching saved lookbooks...</span>
              </div>
            ) : savedOutfits.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 bg-zinc-900/10 border border-dashed border-zinc-850 rounded-3xl text-center px-6">
                <Bookmark className="w-10 h-10 text-zinc-650 mb-4" />
                <h3 className="font-heading text-lg font-bold text-zinc-300">No Saved Outfits</h3>
                <p className="text-xs text-zinc-500 max-w-sm mt-1">
                  Browse the Outfit Generator and click the heart icon on suggestions to store outfits here.
                </p>
              </div>
            ) : (
              <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="show"
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                {savedOutfits.map((outfit) => (
                  <motion.div
                    key={outfit.id}
                    variants={itemVariants}
                    className="bg-zinc-900/40 border border-zinc-850 rounded-3xl p-6 flex flex-col justify-between hover:border-zinc-800 transition-all relative group"
                  >
                    <div>
                      {/* Card header */}
                      <div className="flex justify-between items-start gap-4 mb-4">
                        <div>
                          <h4 className="font-heading font-black text-base text-white group-hover:text-indigo-400 transition-colors">
                            {outfit.name || 'Saved Coordinator Outfit'}
                          </h4>
                          <span className="text-[10px] text-zinc-500 font-semibold block mt-0.5">
                            {outfit.occasion} — {outfit.category}
                          </span>
                        </div>
                        
                        <button
                          onClick={() => toggleSaveOutfit(outfit)}
                          className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 transition-all hover:bg-rose-500/20"
                        >
                          <Heart className="w-4 h-4 fill-current" />
                        </button>
                      </div>

                      {/* Items */}
                      <div className="space-y-3 pt-2">
                        {outfit.items.map((item, index) => (
                          <div key={index} className="flex gap-3 items-start text-xs">
                            <div className="w-8 h-8 rounded-lg bg-zinc-950 border border-zinc-850 flex items-center justify-center shrink-0 text-zinc-400 font-semibold">
                              {item.type[0].toUpperCase()}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex justify-between gap-2">
                                <span className="font-bold text-zinc-200 truncate">{item.name}</span>
                                <span className="text-indigo-400 font-semibold shrink-0">₹{item.price}</span>
                              </div>
                              <div className="flex items-center gap-1.5 text-[10px] text-zinc-550 mt-0.5">
                                <span className="font-medium">{item.brand}</span>
                                <span>•</span>
                                <div className="flex items-center gap-1">
                                  <span className="w-2 h-2 rounded-full border border-white/5" style={{ backgroundColor: item.color }} />
                                  <span>{item.color}</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* notes */}
                    <div className="mt-6 pt-4 border-t border-zinc-850/80">
                      <p className="text-[11px] leading-relaxed text-zinc-450 italic">
                        {outfit.style_notes}
                      </p>
                      <div className="flex justify-between items-center mt-3 text-[10px] text-zinc-500">
                        <span>Sum: <strong className="text-zinc-400">₹{outfit.budget_used}</strong></span>
                        <span className="text-zinc-600">Saved lookbook</span>
                      </div>

                      {/* Share to Gallery button */}
                      <button
                        onClick={() => handleShareClick(outfit)}
                        className="mt-4 w-full flex items-center justify-center gap-1.5 py-2 px-4 rounded-xl bg-zinc-950 border border-zinc-850 hover:border-zinc-700 hover:bg-zinc-900 text-zinc-350 hover:text-white transition-all text-xs font-bold"
                      >
                        <Compass className="w-3.5 h-3.5 text-indigo-400" />
                        Share to Gallery
                      </button>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </div>
        )}

        {/* Share to Gallery Modal */}
        <AnimatePresence>
          {sharingOutfit && (
            <>
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSharingOutfit(null)}
                className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 cursor-pointer"
              />
              
              {/* Modal Container */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-zinc-950 border border-zinc-900 shadow-2xl rounded-3xl p-6 z-50 overflow-y-auto max-h-[90vh]"
              >
                {/* Header */}
                <div className="flex justify-between items-center pb-4 border-b border-zinc-900 mb-6">
                  <h3 className="font-heading text-lg font-black text-white flex items-center gap-1.5">
                    <Compass className="w-5 h-5 text-indigo-400" />
                    Share Lookbook
                  </h3>
                  <button
                    onClick={() => setSharingOutfit(null)}
                    className="p-1 rounded-lg border border-zinc-850 hover:border-zinc-700 text-zinc-550 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {shareSuccess ? (
                  <div className="text-center py-6 space-y-4">
                    <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center text-emerald-400 mx-auto">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-zinc-200">Successfully Shared!</h4>
                      <p className="text-xs text-zinc-500 mt-1">Your lookbook is now visible in the community feed.</p>
                    </div>
                    <div className="flex gap-3">
                      <button
                        onClick={() => setSharingOutfit(null)}
                        className="flex-1 bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 text-white font-bold py-2 rounded-xl text-xs transition-all"
                      >
                        Close
                      </button>
                      <Link
                        href="/gallery"
                        onClick={() => setSharingOutfit(null)}
                        className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2 rounded-xl text-xs transition-all text-center flex items-center justify-center font-semibold"
                      >
                        Go to Feed
                      </Link>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleShareSubmit} className="space-y-4">
                    
                    {/* Outfit Summary Preview */}
                    <div className="bg-zinc-900/40 border border-zinc-850 rounded-2xl p-4 text-xs">
                      <span className="text-[10px] text-zinc-550 font-extrabold uppercase tracking-wide block mb-2">Lookbook Preview</span>
                      <div className="space-y-2">
                        {sharingOutfit.items.map((item, idx) => (
                          <div key={idx} className="flex justify-between items-center text-zinc-350">
                            <span>{item.name} ({item.type})</span>
                            <span className="text-zinc-500">₹{item.price}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Caption */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-zinc-400">Add Caption</label>
                      <textarea
                        placeholder="What inspired this look? Describe styling combinations..."
                        required
                        rows={3}
                        value={shareCaption}
                        onChange={(e) => setShareCaption(e.target.value)}
                        className="w-full bg-zinc-900/60 border border-zinc-850 rounded-xl p-3 text-xs text-white placeholder-zinc-655 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 resize-none"
                      />
                    </div>

                    {/* Tags */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-zinc-400">Occasion Tag</label>
                        <select
                          value={shareOccasion}
                          onChange={(e) => setShareOccasion(e.target.value)}
                          className="w-full bg-zinc-900/60 border border-zinc-850 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                        >
                          {OCCASIONS.map(o => (
                            <option key={o} value={o}>{o}</option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-zinc-400">Style Tag</label>
                        <select
                          value={shareStyle}
                          onChange={(e) => setShareStyle(e.target.value)}
                          className="w-full bg-zinc-900/60 border border-zinc-850 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                        >
                          {CATEGORIES.map(c => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Submit */}
                    <button
                      type="submit"
                      disabled={isSharingLoading || !shareCaption.trim()}
                      className="w-full flex h-11 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs transition-all shadow-lg disabled:opacity-40"
                    >
                      {isSharingLoading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Sharing Lookbook...
                        </>
                      ) : (
                        <>
                          Share to Feed
                          <Compass className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </form>
                )}

              </motion.div>
            </>
          )}
        </AnimatePresence>

      </div>
    </div>
  )
}
