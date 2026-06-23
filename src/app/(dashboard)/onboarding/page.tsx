'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { useFitCheckStore } from '@/store'
import { useAuth } from '@/components/layout/SessionProvider'
import { createClient } from '@/lib/supabase/client'
import { Shirt, ArrowLeft, ArrowRight, Check, Plus, X, DollarSign, Loader2, Info, User, Activity, Smile, Compass } from "lucide-react"

// Step definitions
const STEPS = [
  { number: 1, title: 'Body Shape' },
  { number: 2, title: 'Skin Tone' },
  { number: 3, title: 'Gender & Age' },
  { number: 4, title: 'Colors' },
  { number: 5, title: 'Budget & Goals' }
]

const BODY_SHAPES = [
  { id: 'Apple', label: 'Apple', description: 'Rounded shoulders, full bust, weight carried mostly around the midsection.', icon: '🍎' },
  { id: 'Pear', label: 'Pear', description: 'Hips are wider than the shoulders, with a defined waistline.', icon: '🍐' },
  { id: 'Hourglass', label: 'Hourglass', description: 'Shoulders and hips are equal in width, with a narrow, defined waist.', icon: '⏳' },
  { id: 'Rectangle', label: 'Rectangle', description: 'Shoulders, waist, and hips are of relatively similar widths.', icon: '📐' },
  { id: 'Inverted Triangle', label: 'Inverted Triangle', description: 'Shoulders or bust are broader than the hips.', icon: '🔻' }
]

const SKIN_TONES = [
  { id: 'Fair', label: 'Fair', hex: '#FDF0E6', desc: 'Porcelain or ivory hues, burns easily' },
  { id: 'Medium', label: 'Medium', hex: '#F3D3B5', desc: 'Warm sand or golden undertones, tans gradually' },
  { id: 'Olive', label: 'Olive', hex: '#C39B78', desc: 'Mediterranean or tan hues, rich yellow/green undertones' },
  { id: 'Dark', label: 'Dark', hex: '#764F35', desc: 'Deep bronze or dark brown tones, rarely burns' }
]

const GENDERS = ['Female', 'Male', 'Non-binary', 'Prefer not to say']
const AGE_RANGES = ['Under 18', '18-24', '25-34', '35-44', '45-54', '55+']

const COLOR_PALETTE = [
  { name: 'Black', hex: '#000000' },
  { name: 'White', hex: '#FFFFFF' },
  { name: 'Navy', hex: '#0B2240' },
  { name: 'Charcoal', hex: '#36454F' },
  { name: 'Olive', hex: '#3B3C36' },
  { name: 'Beige', hex: '#F5F5DC' },
  { name: 'Burgundy', hex: '#800020' },
  { name: 'Camel', hex: '#C19A6B' },
  { name: 'Rust', hex: '#B7410E' },
  { name: 'Emerald', hex: '#50C878' },
  { name: 'Sage', hex: '#9C9F84' },
  { name: 'Lavender', hex: '#E6E6FA' },
  { name: 'Mustard', hex: '#FFDB58' },
  { name: 'Royal Blue', hex: '#4169E1' }
]

export default function OnboardingPage() {
  const router = useRouter()
  const supabase = createClient()
  const { user, isLoading: isAuthLoading } = useAuth()
  
  // Zustand State
  const { onboardingData, setOnboardingData } = useFitCheckStore()
  
  // Local wizard navigation
  const [step, setStep] = useState(1)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  // Tag inputs helper state
  const [brandInput, setBrandInput] = useState('')

  // If user is loaded, check if we need to verify auth status
  useEffect(() => {
    if (!isAuthLoading && !user) {
      router.push('/login')
    }
  }, [user, isAuthLoading, router])

  const nextStep = () => {
    // Basic validation before going forward
    if (step === 1 && !onboardingData.bodyShape) {
      setError('Please select a body shape to continue')
      return
    }
    if (step === 2 && !onboardingData.skinTone) {
      setError('Please select your skin tone to continue')
      return
    }
    if (step === 3 && (!onboardingData.gender || !onboardingData.age)) {
      setError('Please select both gender and age range')
      return
    }
    
    setError(null)
    setStep((prev) => Math.min(prev + 1, 5))
  }

  const prevStep = () => {
    setError(null)
    setStep((prev) => Math.max(prev - 1, 1))
  }

  const handleAddBrand = (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    const trimmed = brandInput.trim()
    if (trimmed && !onboardingData.preferredBrands.includes(trimmed)) {
      setOnboardingData({
        preferredBrands: [...onboardingData.preferredBrands, trimmed]
      })
      setBrandInput('')
    }
  }

  const handleRemoveBrand = (brandToRemove: string) => {
    setOnboardingData({
      preferredBrands: onboardingData.preferredBrands.filter(b => b !== brandToRemove)
    })
  }

  const handleColorToggle = (colorName: string, listType: 'preferred' | 'disliked') => {
    setError(null)
    const preferred = [...onboardingData.preferredColors]
    const disliked = [...onboardingData.dislikedColors]

    if (listType === 'preferred') {
      if (preferred.includes(colorName)) {
        setOnboardingData({ preferredColors: preferred.filter(c => c !== colorName) })
      } else {
        // Remove from disliked list if it is there
        setOnboardingData({
          preferredColors: [...preferred, colorName],
          dislikedColors: disliked.filter(c => c !== colorName)
        })
      }
    } else {
      if (disliked.includes(colorName)) {
        setOnboardingData({ dislikedColors: disliked.filter(c => c !== colorName) })
      } else {
        // Remove from preferred list if it is there
        setOnboardingData({
          dislikedColors: [...disliked, colorName],
          preferredColors: preferred.filter(c => c !== colorName)
        })
      }
    }
  }

  const handleSubmit = async () => {
    if (!user) return
    setIsSubmitting(true)
    setError(null)

    try {
      const { error: upsertError } = await supabase
        .from('profiles')
        .upsert({
          id: user.id,
          body_shape: onboardingData.bodyShape,
          skin_tone: onboardingData.skinTone,
          gender: onboardingData.gender,
          age_range: onboardingData.age,
          preferred_colors: onboardingData.preferredColors,
          disliked_colors: onboardingData.dislikedColors,
          budget_min: onboardingData.budgetMin,
          budget_max: onboardingData.budgetMax,
          preferred_brands: onboardingData.preferredBrands,
          style_goals: onboardingData.styleGoals,
        })

      if (upsertError) throw upsertError

      router.push('/dashboard')
      router.refresh()
    } catch (err: any) {
      console.error(err)
      setError(err.message || 'Error updating style profile')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isAuthLoading || !user) {
    return (
      <div className="flex-1 min-h-screen bg-zinc-950 flex items-center justify-center font-sans">
        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
      </div>
    )
  }

  // Animation variants
  const slideVariants = {
    initial: { opacity: 0, x: 20 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -20 }
  }

  return (
    <div className="flex-1 min-h-screen bg-zinc-950 text-zinc-50 font-sans py-12 px-6 flex flex-col items-center justify-center relative">
      
      {/* Decorative Blur */}
      <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-indigo-500/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-purple-500/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="w-full max-w-2xl bg-zinc-900/40 border border-zinc-800/80 rounded-3xl p-8 backdrop-blur-md shadow-2xl relative overflow-hidden flex flex-col justify-between min-h-[580px]">
        
        <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-indigo-500/20 to-transparent" />

        {/* Progress Bar & Header */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-400">
              Style Configurator
            </span>
            <span className="text-xs text-zinc-400 font-semibold">
              Step {step} of 5
            </span>
          </div>

          <div className="w-full h-1.5 bg-zinc-950 rounded-full mb-8 overflow-hidden border border-zinc-850">
            <motion.div 
              className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-fuchsia-500 rounded-full"
              initial={{ width: '0%' }}
              animate={{ width: `${(step / 5) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>

          {error && (
            <div className="mb-6 bg-rose-500/10 border border-rose-500/30 rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-rose-300">
              <Info className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Wizard Form Body */}
        <div className="flex-1 flex flex-col justify-center py-4">
          <AnimatePresence mode="wait">
            
            {/* STEP 1: BODY SHAPE */}
            {step === 1 && (
              <motion.div
                key="step-1"
                variants={slideVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ duration: 0.25 }}
                className="space-y-4"
              >
                <div className="mb-4 text-center sm:text-left">
                  <h2 className="font-heading text-2xl font-black text-white flex items-center gap-2">
                    <Activity className="w-6 h-6 text-indigo-400" />
                    What is your body shape?
                  </h2>
                  <p className="text-xs text-zinc-400 mt-1">
                    Select the option that matches your proportions for perfect styling fits.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {BODY_SHAPES.map((shape) => {
                    const isSelected = onboardingData.bodyShape === shape.id
                    return (
                      <button
                        key={shape.id}
                        onClick={() => {
                          setOnboardingData({ bodyShape: shape.id })
                          setError(null)
                        }}
                        className={`text-left p-4 rounded-2xl border transition-all flex items-start gap-3.5 relative ${
                          isSelected
                            ? 'bg-indigo-500/10 border-indigo-500/50 text-indigo-300 shadow-md shadow-indigo-500/5'
                            : 'bg-zinc-950/40 border-zinc-800 hover:border-zinc-700 text-zinc-300 hover:bg-zinc-950/60'
                        }`}
                      >
                        <span className="text-3xl mt-1 shrink-0">{shape.icon}</span>
                        <div>
                          <h4 className="text-sm font-bold text-zinc-100">{shape.label}</h4>
                          <p className="text-[11px] text-zinc-400 leading-relaxed mt-1">
                            {shape.description}
                          </p>
                        </div>
                        {isSelected && (
                          <div className="absolute top-3 right-3 w-4 h-4 bg-indigo-500 rounded-full flex items-center justify-center">
                            <Check className="w-2.5 h-2.5 text-white" />
                          </div>
                        )}
                      </button>
                    )
                  })}
                </div>
              </motion.div>
            )}

            {/* STEP 2: SKIN TONE */}
            {step === 2 && (
              <motion.div
                key="step-2"
                variants={slideVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ duration: 0.25 }}
                className="space-y-6"
              >
                <div className="mb-4 text-center sm:text-left">
                  <h2 className="font-heading text-2xl font-black text-white flex items-center gap-2">
                    <Smile className="w-6 h-6 text-indigo-400" />
                    Select your skin tone category
                  </h2>
                  <p className="text-xs text-zinc-400 mt-1">
                    This helps our Groq recommendations generate colors that complement your skin complexion.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {SKIN_TONES.map((tone) => {
                    const isSelected = onboardingData.skinTone === tone.id
                    return (
                      <button
                        key={tone.id}
                        onClick={() => {
                          setOnboardingData({ skinTone: tone.id })
                          setError(null)
                        }}
                        className={`text-left p-4 rounded-2xl border transition-all flex items-center gap-4 relative ${
                          isSelected
                            ? 'bg-indigo-500/10 border-indigo-500/50 text-indigo-300 shadow-md shadow-indigo-500/5'
                            : 'bg-zinc-950/40 border-zinc-800 hover:border-zinc-700 text-zinc-300 hover:bg-zinc-950/60'
                        }`}
                      >
                        <div
                          className="w-12 h-12 rounded-full border border-black/20 shrink-0 shadow-inner"
                          style={{ backgroundColor: tone.hex }}
                        />
                        <div>
                          <h4 className="text-sm font-bold text-zinc-100">{tone.label}</h4>
                          <p className="text-xs text-zinc-400 mt-0.5">{tone.desc}</p>
                        </div>
                        {isSelected && (
                          <div className="absolute top-4 right-4 w-4 h-4 bg-indigo-500 rounded-full flex items-center justify-center">
                            <Check className="w-2.5 h-2.5 text-white" />
                          </div>
                        )}
                      </button>
                    )
                  })}
                </div>
              </motion.div>
            )}

            {/* STEP 3: GENDER & AGE */}
            {step === 3 && (
              <motion.div
                key="step-3"
                variants={slideVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ duration: 0.25 }}
                className="space-y-8"
              >
                <div className="mb-4 text-center sm:text-left">
                  <h2 className="font-heading text-2xl font-black text-white flex items-center gap-2">
                    <User className="w-6 h-6 text-indigo-400" />
                    Gender & Age Range
                  </h2>
                  <p className="text-xs text-zinc-400 mt-1">
                    Help us customize the lookbook suggestions specifically for your demographics.
                  </p>
                </div>

                <div className="space-y-6">
                  {/* Gender Selector */}
                  <div className="space-y-3">
                    <label className="text-xs font-bold text-zinc-450 tracking-wider uppercase">Gender Identification</label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {GENDERS.map((g) => {
                        const isSelected = onboardingData.gender === g
                        return (
                          <button
                            key={g}
                            onClick={() => {
                              setOnboardingData({ gender: g })
                              setError(null)
                            }}
                            className={`py-3 px-4 rounded-xl border text-center text-xs font-semibold transition-all ${
                              isSelected
                                ? 'bg-indigo-500/10 border-indigo-500/50 text-indigo-300'
                                : 'bg-zinc-950/40 border-zinc-800 hover:border-zinc-700 text-zinc-300'
                            }`}
                          >
                            {g}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* Age Range Selector */}
                  <div className="space-y-3">
                    <label className="text-xs font-bold text-zinc-455 tracking-wider uppercase">Age Range</label>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                      {AGE_RANGES.map((ageRange) => {
                        const isSelected = onboardingData.age === ageRange
                        return (
                          <button
                            key={ageRange}
                            onClick={() => {
                              setOnboardingData({ age: ageRange })
                              setError(null)
                            }}
                            className={`py-3 px-1 rounded-xl border text-center text-xs font-semibold transition-all ${
                              isSelected
                                ? 'bg-indigo-500/10 border-indigo-500/50 text-indigo-300'
                                : 'bg-zinc-950/40 border-zinc-800 hover:border-zinc-700 text-zinc-300'
                            }`}
                          >
                            {ageRange}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* STEP 4: COLOR PREFERENCES */}
            {step === 4 && (
              <motion.div
                key="step-4"
                variants={slideVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ duration: 0.25 }}
                className="space-y-6"
              >
                <div className="mb-4 text-center sm:text-left">
                  <h2 className="font-heading text-2xl font-black text-white flex items-center gap-2">
                    <Compass className="w-6 h-6 text-indigo-400" />
                    Color Preferences
                  </h2>
                  <p className="text-xs text-zinc-400 mt-1 text-center sm:text-left">
                    Left-click colors to mark them as <strong>Preferred (Indigo Outline)</strong>, or right-click / toggle to mark as <strong>Disliked (Red Outline)</strong>.
                  </p>
                </div>

                <div className="space-y-6">
                  {/* Preferred Colors Selection */}
                  <div className="space-y-2.5">
                    <label className="text-xs font-bold text-zinc-450 uppercase tracking-wide">Preferred Colors (I Love Wearing):</label>
                    <div className="flex flex-wrap gap-2">
                      {COLOR_PALETTE.map((color) => {
                        const isPreferred = onboardingData.preferredColors.includes(color.name)
                        return (
                          <button
                            key={`pref-${color.name}`}
                            onClick={() => handleColorToggle(color.name, 'preferred')}
                            className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium transition-all ${
                              isPreferred
                                ? 'bg-indigo-600/10 border-indigo-500 text-indigo-300'
                                : 'bg-zinc-950/40 border-zinc-800 hover:border-zinc-700 text-zinc-400'
                            }`}
                          >
                            <span 
                              className="w-3.5 h-3.5 rounded-full border border-white/10 shrink-0" 
                              style={{ backgroundColor: color.hex }}
                            />
                            {color.name}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* Disliked Colors Selection */}
                  <div className="space-y-2.5">
                    <label className="text-xs font-bold text-zinc-450 uppercase tracking-wide">Disliked Colors (Avoid Recommending):</label>
                    <div className="flex flex-wrap gap-2">
                      {COLOR_PALETTE.map((color) => {
                        const isDisliked = onboardingData.dislikedColors.includes(color.name)
                        return (
                          <button
                            key={`dis-${color.name}`}
                            onClick={() => handleColorToggle(color.name, 'disliked')}
                            className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium transition-all ${
                              isDisliked
                                ? 'bg-rose-600/10 border-rose-500 text-rose-300'
                                : 'bg-zinc-950/40 border-zinc-800 hover:border-zinc-700 text-zinc-400'
                            }`}
                          >
                            <span 
                              className="w-3.5 h-3.5 rounded-full border border-white/10 shrink-0" 
                              style={{ backgroundColor: color.hex }}
                            />
                            {color.name}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* STEP 5: BUDGET & GOALS */}
            {step === 5 && (
              <motion.div
                key="step-5"
                variants={slideVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ duration: 0.25 }}
                className="space-y-6"
              >
                <div className="mb-4 text-center sm:text-left">
                  <h2 className="font-heading text-2xl font-black text-white flex items-center gap-2">
                    <Shirt className="w-6 h-6 text-indigo-400" />
                    Budget, Brands & Style Goals
                  </h2>
                  <p className="text-xs text-zinc-400 mt-1">
                    Finalize your style profile details to complete setup.
                  </p>
                </div>

                <div className="space-y-5">
                  {/* Budget Ranges */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <label className="font-bold text-zinc-450 uppercase tracking-wide">Approximate Item Budget (₹)</label>
                      <span className="text-indigo-400 font-semibold">
                        ₹{onboardingData.budgetMin} — ₹{onboardingData.budgetMax}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <span className="text-[10px] text-zinc-500">Min Price</span>
                        <input
                          type="range"
                          min="0"
                          max="200"
                          step="10"
                          value={onboardingData.budgetMin}
                          onChange={(e) => setOnboardingData({ budgetMin: parseInt(e.target.value) })}
                          className="w-full accent-indigo-500 bg-zinc-950 h-1 rounded"
                        />
                      </div>
                      <div className="space-y-1">
                        <span className="text-[10px] text-zinc-500">Max Price</span>
                        <input
                          type="range"
                          min="100"
                          max="1000"
                          step="25"
                          value={onboardingData.budgetMax}
                          onChange={(e) => setOnboardingData({ budgetMax: parseInt(e.target.value) })}
                          className="w-full accent-indigo-500 bg-zinc-950 h-1 rounded"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Brand input */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-zinc-450 uppercase tracking-wide">Preferred Brands</label>
                    <form onSubmit={handleAddBrand} className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Nike, Levi's, Zara..."
                        value={brandInput}
                        onChange={(e) => setBrandInput(e.target.value)}
                        className="flex-1 bg-zinc-950/60 border border-zinc-800 rounded-xl px-4 py-2 text-xs text-white placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all"
                      />
                      <button
                        type="submit"
                        className="bg-indigo-600 hover:bg-indigo-500 rounded-xl px-4 py-2 text-xs font-bold flex items-center justify-center gap-1 transition-all"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Add
                      </button>
                    </form>
                    
                    {/* Brands tag list */}
                    {onboardingData.preferredBrands.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {onboardingData.preferredBrands.map((brand) => (
                          <span
                            key={brand}
                            className="inline-flex items-center gap-1.5 bg-zinc-950 border border-zinc-800 text-zinc-300 rounded-lg px-2.5 py-1 text-xs"
                          >
                            {brand}
                            <button
                              type="button"
                              onClick={() => handleRemoveBrand(brand)}
                              className="text-zinc-500 hover:text-zinc-300"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Style Goals */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-zinc-450 uppercase tracking-wide">What are your styling goals?</label>
                    <textarea
                      placeholder="e.g., I want to look more professional, transition my wardrobe to sustainable clothes, or build a cohesive daily capsule wardrobe."
                      value={onboardingData.styleGoals}
                      onChange={(e) => setOnboardingData({ styleGoals: e.target.value })}
                      rows={3}
                      className="w-full bg-zinc-950/60 border border-zinc-800 rounded-xl p-3.5 text-xs text-white placeholder-zinc-650 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all resize-none"
                    />
                  </div>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>

        {/* Wizard Footer Controls */}
        <div className="flex justify-between items-center mt-6 pt-6 border-t border-zinc-800/60">
          <button
            onClick={prevStep}
            disabled={step === 1 || isSubmitting}
            className="flex items-center gap-1.5 text-zinc-400 hover:text-white text-xs font-bold py-2.5 px-4 rounded-xl border border-zinc-850 hover:border-zinc-750 transition-all disabled:opacity-30 disabled:pointer-events-none"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>

          {step < 5 ? (
            <button
              onClick={nextStep}
              className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold py-2.5 px-6 rounded-xl transition-all"
            >
              Next
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="flex items-center gap-1.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-bold py-2.5 px-6 rounded-xl transition-all shadow-lg shadow-indigo-500/10 disabled:opacity-50 disabled:pointer-events-none"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating Profile...
                </>
              ) : (
                <>
                  Complete Setup
                  <Check className="w-4 h-4" />
                </>
              )}
            </button>
          )}
        </div>

      </div>
    </div>
  )
}
