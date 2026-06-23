'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { useAuth } from '@/components/layout/SessionProvider'
import { createClient } from '@/lib/supabase/client'
import ImageUpload from '@/components/ui/ImageUpload'
import { User, Shirt, Settings, Check, RefreshCw, AlertCircle, Tag, X, Palette, Heart } from "lucide-react"

const CURATED_COLORS = [
  'Black', 'White', 'Navy', 'Grey', 'Olive', 'Beige', 'Burgundy', 'Camel', 'Rust', 'Sage',
  'Red', 'Blue', 'Green', 'Yellow', 'Pink', 'Purple', 'Orange', 'Brown'
]

const BODY_SHAPES = ['Hourglass', 'Rectangle', 'Pear', 'Inverted Triangle', 'Apple', 'Athletic']
const SKIN_TONES = ['Fair', 'Light', 'Medium', 'Olive', 'Tan', 'Dark']
const GENDERS = ['Male', 'Female', 'Non-binary', 'Prefer not to say']
const AGE_RANGES = ['18-24', '25-34', '35-44', '45-54', '55+']

export default function ProfileSettingsPage() {
  const router = useRouter()
  const { user, isLoading: isAuthLoading } = useAuth()
  const supabase = createClient()

  // State flags
  const [isPageLoading, setIsPageLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  // Profile fields state
  const [fullName, setFullName] = useState('')
  const [avatarUrl, setAvatarUrl] = useState('')
  const [bodyShape, setBodyShape] = useState('')
  const [skinTone, setSkinTone] = useState('')
  const [gender, setGender] = useState('')
  const [ageRange, setAgeRange] = useState('')
  const [budgetMin, setBudgetMin] = useState(0)
  const [budgetMax, setBudgetMax] = useState(200)
  const [preferredColors, setPreferredColors] = useState<string[]>([])
  const [dislikedColors, setDislikedColors] = useState<string[]>([])
  const [preferredBrands, setPreferredBrands] = useState<string[]>([])
  const [brandInput, setBrandInput] = useState('')
  const [styleGoals, setStyleGoals] = useState('')

  // Route protection
  useEffect(() => {
    if (!isAuthLoading && !user) {
      router.push('/login')
    }
  }, [user, isAuthLoading, router])

  // Load profile details
  useEffect(() => {
    async function fetchProfile() {
      if (!user) return
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .maybeSingle()

        if (error) throw error

        if (data) {
          setFullName(data.full_name || '')
          setAvatarUrl(data.avatar_url || '')
          setBodyShape(data.body_shape || '')
          setSkinTone(data.skin_tone || '')
          setGender(data.gender || '')
          setAgeRange(data.age_range || '')
          setBudgetMin(data.budget_min ?? 0)
          setBudgetMax(data.budget_max ?? 200)
          setPreferredColors(data.preferred_colors || [])
          setDislikedColors(data.disliked_colors || [])
          setPreferredBrands(data.preferred_brands || [])
          setStyleGoals(data.style_goals || '')
        }
      } catch (err: any) {
        console.error('Failed to load profile:', err.message || err)
        setErrorMsg('Failed to load profile parameters.')
      } finally {
        setIsPageLoading(false)
      }
    }

    fetchProfile()
  }, [user, supabase])

  const handleAddBrand = (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    const trimmed = brandInput.trim()
    if (trimmed && !preferredBrands.includes(trimmed)) {
      setPreferredBrands([...preferredBrands, trimmed])
      setBrandInput('')
    }
  }

  const handleRemoveBrand = (brandToRemove: string) => {
    setPreferredBrands(preferredBrands.filter((b) => b !== brandToRemove))
  }

  const togglePreferredColor = (color: string) => {
    if (preferredColors.includes(color)) {
      setPreferredColors(preferredColors.filter((c) => c !== color))
    } else {
      setPreferredColors([...preferredColors, color])
      // Remove from dislikes if present
      setDislikedColors(dislikedColors.filter((c) => c !== color))
    }
  }

  const toggleDislikedColor = (color: string) => {
    if (dislikedColors.includes(color)) {
      setDislikedColors(dislikedColors.filter((c) => c !== color))
    } else {
      setDislikedColors([...dislikedColors, color])
      // Remove from preferred if present
      setPreferredColors(preferredColors.filter((c) => c !== color))
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return

    setIsSaving(true)
    setSuccessMsg(null)
    setErrorMsg(null)

    try {
      const { error } = await supabase
        .from('profiles')
        .upsert({
          id: user.id,
          full_name: fullName,
          avatar_url: avatarUrl,
          body_shape: bodyShape,
          skin_tone: skinTone,
          gender,
          age_range: ageRange,
          budget_min: Number(budgetMin),
          budget_max: Number(budgetMax),
          preferred_colors: preferredColors,
          disliked_colors: dislikedColors,
          preferred_brands: preferredBrands,
          style_goals: styleGoals,
          updated_at: new Date().toISOString(),
        })

      if (error) throw error

      setSuccessMsg('Style profile successfully synced!')
      router.refresh()
    } catch (err: any) {
      console.error('Error updating profile:', err)
      setErrorMsg(err.message || 'An error occurred while saving your settings.')
    } finally {
      setIsSaving(false)
    }
  }

  if (isPageLoading || isAuthLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] bg-zinc-950 text-zinc-400 gap-3">
        <RefreshCw className="w-6 h-6 animate-spin text-indigo-400" />
        <span>Syncing settings dashboard...</span>
      </div>
    )
  }

  return (
    <div className="flex-1 min-h-screen bg-zinc-950 text-zinc-50 font-sans py-12 px-6 relative overflow-x-hidden">
      
      {/* Glow backgrounds */}
      <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-indigo-500/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-purple-500/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-4xl mx-auto space-y-8 relative">
        
        {/* Header */}
        <div className="pb-6 border-b border-zinc-900 flex justify-between items-center">
          <div>
            <h1 className="font-heading text-3xl font-black text-white flex items-center gap-2">
              <Settings className="w-8 h-8 text-indigo-400" />
              Profile Settings
            </h1>
            <p className="text-sm text-zinc-400 mt-1">
              Customize your metrics, colors, and brands to refine Groq styling recommendations.
            </p>
          </div>
        </div>

        <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          
          {/* Left: Avatar Column */}
          <div className="md:col-span-4 bg-zinc-900/40 border border-zinc-800/80 rounded-3xl p-6 backdrop-blur-md space-y-6">
            <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block border-b border-zinc-850 pb-2.5">
              Profile Avatar
            </span>
            
            <ImageUpload
              folder="avatars"
              onUpload={({ url }) => setAvatarUrl(url)}
              label=""
              previewUrl={avatarUrl}
            />

            <p className="text-[10px] text-zinc-550 leading-relaxed text-center">
              Your avatar is stored securely on Cloudinary and will be displayed in the community gallery feed.
            </p>
          </div>

          {/* Right: Profile Info Form */}
          <div className="md:col-span-8 space-y-6">
            
            {/* Box 1: Core details */}
            <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-3xl p-6 backdrop-blur-md space-y-4">
              <h3 className="text-sm font-bold text-zinc-200 flex items-center gap-1.5 pb-2 border-b border-zinc-850">
                <User className="w-4 h-4 text-indigo-400" />
                Personal Details
              </h3>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-400">Full Name</label>
                  <input
                    type="text"
                    placeholder="Enter your name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full bg-zinc-950/60 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-400">Gender</label>
                    <select
                      value={gender}
                      onChange={(e) => setGender(e.target.value)}
                      className="w-full bg-zinc-950/60 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    >
                      <option value="" className="bg-zinc-950">Select gender</option>
                      {GENDERS.map((g) => (
                        <option key={g} value={g} className="bg-zinc-950">{g}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-400">Age Range</label>
                    <select
                      value={ageRange}
                      onChange={(e) => setAgeRange(e.target.value)}
                      className="w-full bg-zinc-950/60 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    >
                      <option value="" className="bg-zinc-950">Select age range</option>
                      {AGE_RANGES.map((r) => (
                        <option key={r} value={r} className="bg-zinc-950">{r}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-400">Body Shape</label>
                    <select
                      value={bodyShape}
                      onChange={(e) => setBodyShape(e.target.value)}
                      className="w-full bg-zinc-950/60 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    >
                      <option value="" className="bg-zinc-950">Select body shape</option>
                      {BODY_SHAPES.map((s) => (
                        <option key={s} value={s} className="bg-zinc-950">{s}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-400">Skin Tone</label>
                    <select
                      value={skinTone}
                      onChange={(e) => setSkinTone(e.target.value)}
                      className="w-full bg-zinc-950/60 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    >
                      <option value="" className="bg-zinc-950">Select skin tone</option>
                      {SKIN_TONES.map((t) => (
                        <option key={t} value={t} className="bg-zinc-950">{t}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-400">Min Outfit Budget (₹)</label>
                    <input
                      type="number"
                      value={budgetMin}
                      onChange={(e) => setBudgetMin(parseInt(e.target.value) || 0)}
                      className="w-full bg-zinc-950/60 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-400">Max Outfit Budget (₹)</label>
                    <input
                      type="number"
                      value={budgetMax}
                      onChange={(e) => setBudgetMax(parseInt(e.target.value) || 0)}
                      className="w-full bg-zinc-950/60 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Box 2: Colors and preferences */}
            <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-3xl p-6 backdrop-blur-md space-y-5">
              <h3 className="text-sm font-bold text-zinc-200 flex items-center gap-1.5 pb-2 border-b border-zinc-850">
                <Palette className="w-4 h-4 text-indigo-400" />
                Color Preferences
              </h3>

              <div className="space-y-4">
                {/* Curated color select */}
                <div className="space-y-2">
                  <span className="text-[11px] font-semibold text-zinc-400 block">Preferred Colors (Tap to toggles)</span>
                  <div className="flex flex-wrap gap-1.5">
                    {CURATED_COLORS.map((c) => {
                      const isActive = preferredColors.includes(c)
                      return (
                        <button
                          key={`pref-${c}`}
                          type="button"
                          onClick={() => togglePreferredColor(c)}
                          className={`px-3 py-1 rounded-xl text-[10px] font-semibold transition-all border ${
                            isActive
                              ? 'bg-indigo-500/15 border-indigo-500/30 text-indigo-300'
                              : 'bg-zinc-950/40 border-zinc-850 text-zinc-450 hover:text-zinc-300 hover:border-zinc-700'
                          }`}
                        >
                          {c}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-[11px] font-semibold text-zinc-405 block">Disliked Colors (Toggles to avoid)</span>
                  <div className="flex flex-wrap gap-1.5">
                    {CURATED_COLORS.map((c) => {
                      const isActive = dislikedColors.includes(c)
                      return (
                        <button
                          key={`dis-${c}`}
                          type="button"
                          onClick={() => toggleDislikedColor(c)}
                          className={`px-3 py-1 rounded-xl text-[10px] font-semibold transition-all border ${
                            isActive
                              ? 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                              : 'bg-zinc-950/40 border-zinc-855 text-zinc-450 hover:text-zinc-300 hover:border-zinc-700'
                          }`}
                        >
                          {c}
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Box 3: Brands and goals */}
            <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-3xl p-6 backdrop-blur-md space-y-4">
              <h3 className="text-sm font-bold text-zinc-200 flex items-center gap-1.5 pb-2 border-b border-zinc-850">
                <Heart className="w-4 h-4 text-indigo-400" />
                Brands & Goals
              </h3>

              <div className="space-y-4">
                {/* Preferred Brands */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-400">Preferred Brands</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="e.g. Nike, Zara, Levi's"
                      value={brandInput}
                      onChange={(e) => setBrandInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleAddBrand(e)}
                      className="flex-1 bg-zinc-950/60 border border-zinc-800 rounded-xl px-4 py-2 text-xs text-white placeholder-zinc-650 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleAddBrand}
                      className="bg-zinc-800 hover:bg-zinc-750 text-white rounded-xl px-4 text-xs font-bold"
                    >
                      Add
                    </button>
                  </div>

                  {preferredBrands.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {preferredBrands.map((brand) => (
                        <span
                          key={brand}
                          className="inline-flex items-center gap-1 bg-zinc-900 border border-zinc-800 text-zinc-300 rounded-lg px-2.5 py-0.5 text-[10px]"
                        >
                          {brand}
                          <button
                            type="button"
                            onClick={() => handleRemoveBrand(brand)}
                            className="text-zinc-550 hover:text-zinc-300"
                          >
                            <X className="w-2.5 h-2.5" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Style Goals */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-400">Styling Goals</label>
                  <textarea
                    placeholder="Describe your styling goals, fashion inspirations, or look coordinates..."
                    value={styleGoals}
                    onChange={(e) => setStyleGoals(e.target.value)}
                    rows={3}
                    className="w-full bg-zinc-950/60 border border-zinc-800 rounded-xl p-3 text-xs text-white placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-indigo-500 resize-none"
                  />
                </div>
              </div>
            </div>

            {/* Error and Success Info displays */}
            {successMsg && (
              <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-4 flex items-start gap-2.5 text-xs text-emerald-300">
                <Check className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{successMsg}</span>
              </div>
            )}

            {errorMsg && (
              <div className="bg-rose-500/10 border border-rose-500/20 rounded-2xl p-4 flex items-start gap-2.5 text-xs text-rose-300">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Save Button */}
            <button
              type="submit"
              disabled={isSaving}
              className="w-full flex h-12 items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs transition-all shadow-lg disabled:opacity-40"
            >
              {isSaving ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Syncing style profile...
                </>
              ) : (
                <>
                  Save Profile Settings
                  <Check className="w-4 h-4" />
                </>
              )}
            </button>

          </div>

        </form>

      </div>
    </div>
  )
}
