'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { Shirt, Layers, User as UserIcon, ChevronRight, UploadCloud, Check, HelpCircle, MessageSquare, ArrowRight, TrendingUp, Cpu, Bookmark, CheckCircle2, X, CreditCard, Smartphone, Building } from "lucide-react"

// Mock wardrobe items for the interactive try-on preview
interface DemoGarment {
  id: string
  name: string
  category: string
  color: string
  svgPath: React.ReactNode
  bgGradient: string
}

const DEMO_GARMENTS: DemoGarment[] = [
  {
    id: 'garment-1',
    name: 'Oversized Trench',
    category: 'Outerwear',
    color: '#D2B48C',
    bgGradient: 'from-amber-100 to-amber-200 text-amber-800',
    svgPath: (
      <svg className="w-12 h-12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M4 3h16l-2 9h-12L4 3z" />
        <path d="M7 12v9h4v-5h2v5h4v-9" />
        <path d="M12 3v9" />
      </svg>
    )
  },
  {
    id: 'garment-2',
    name: 'Denim Jacket',
    category: 'Outerwear',
    color: '#4682B4',
    bgGradient: 'from-blue-100 to-blue-200 text-blue-800',
    svgPath: (
      <svg className="w-12 h-12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M5 4h14l1 7h-3v10H7V11H4l1-7z" />
        <path d="M10 4v7h4V4" />
      </svg>
    )
  },
  {
    id: 'garment-3',
    name: 'Biker Jacket',
    category: 'Outerwear',
    color: '#1A1A1A',
    bgGradient: 'from-zinc-800 to-zinc-900 text-zinc-100',
    svgPath: (
      <svg className="w-12 h-12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M6 3h12l2 6h-3v12H7V9H4l2-6z" />
        <path d="M10 9l2-3 2 3" />
        <path d="M8 3v18M16 3v18" />
      </svg>
    )
  },
  {
    id: 'garment-4',
    name: 'Floral Dress',
    category: 'Full Body',
    color: '#FFB6C1',
    bgGradient: 'from-rose-100 to-rose-200 text-rose-800',
    svgPath: (
      <svg className="w-12 h-12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M9 3h6l3 5-2 13H8L6 8l3-5z" />
        <path d="M12 3v5" />
        <circle cx="12" cy="12" r="1" />
        <circle cx="15" cy="15" r="1" />
        <circle cx="9" cy="14" r="1" />
      </svg>
    )
  }
]

// Mock interactive stylist conversations
interface StylistPrompt {
  question: string
  answer: string
}

const STYLIST_PROMPTS: StylistPrompt[] = [
  {
    question: 'How should I style an oversized trench for a smart-casual office?',
    answer: 'Pair the oversized trench with slim-fit cream trousers and a tucked-in olive knit polo. Anchor the outfit with dark brown leather loafers. This balances the relaxed, voluminous outerwear with tailored, structured pieces, maintaining professionalism while expressing modern style.'
  },
  {
    question: 'What fits best with a blue denim jacket for a weekend brunch?',
    answer: 'Create a stylish contrast by pairing your blue denim jacket with black utility cargo pants and a clean white heavyweight tee. Add white minimalist sneakers and a silver chain necklace. Refrain from wearing matching denim pants (unless shades differ significantly) to avoid a "double-denim" clash.'
  },
  {
    question: 'Build a capsule wardrobe for a 3-day business trip to London.',
    answer: 'Focus on versatile, easily layerable pieces: 1 navy unstructured blazer, 2 tailored oxford shirts (white & light blue), 1 pair of grey wool trousers, 1 pair of dark denim jeans, and 1 merino wool crewneck sweater. For shoes, bring leather chelsea boots—they bridge the gap between business meetings and casual dinners.'
  }
]

export default function LandingPage() {
  const [selectedGarment, setSelectedGarment] = useState<DemoGarment>(DEMO_GARMENTS[0])
  const [activeChatIndex, setActiveChatIndex] = useState<number | null>(null)
  const [isTyping, setIsTyping] = useState<boolean>(false)
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState<boolean>(false)
  const [isProcessingPayment, setIsProcessingPayment] = useState<boolean>(false)

  const handlePayment = async () => {
    try {
      setIsProcessingPayment(true)
      
      // 1. Create mock order
      const res = await fetch('/api/payment/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan: 'stylist_pro' })
      })
      const order = await res.json()

      if (order.error) {
        throw new Error(order.error)
      }

      // 2. Simulate payment processing since user has no Razorpay API keys
      // We wait for 2 seconds to give a "processing" feel
      await new Promise(resolve => setTimeout(resolve, 2000))

      // 3. Verify Payment (Mock)
      const verifyRes = await fetch('/api/payment/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          razorpay_order_id: order.id,
          razorpay_payment_id: `pay_mock_${Math.random().toString(36).substring(7)}`,
          razorpay_signature: 'mock_signature_no_api_keys'
        })
      })
      const verifyData = await verifyRes.json()
      
      if (verifyData.success) {
        setIsPaymentModalOpen(false)
        // Redirect to signup with success parameter
        window.location.href = '/signup?payment=success'
      } else {
        alert('Payment verification failed. Please contact support.')
      }

    } catch (error) {
      console.error('Payment Error:', error)
      alert('Could not initialize payment. Please try again.')
    } finally {
      setIsProcessingPayment(false)
    }
  }

  const handlePromptClick = (index: number) => {
    if (activeChatIndex === index) return
    setIsTyping(true)
    setActiveChatIndex(index)
    
    // Simulate Groq thinking/typing latency
    const timer = setTimeout(() => {
      setIsTyping(false)
    }, 1200)

    return () => clearTimeout(timer)
  }

  return (
    <div className="w-full min-h-screen bg-zinc-950 text-zinc-50 overflow-x-hidden">
      
      {/* Background Glows */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-1/3 right-1/4 w-[500px] h-[500px] bg-violet-600/10 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-1/4 left-10 w-96 h-96 bg-fuchsia-600/5 rounded-full blur-[120px] pointer-events-none" />

      {/* Header / Navigation */}
      <header className="sticky top-0 z-50 w-full border-b border-zinc-900 bg-zinc-950/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-500 via-purple-500 to-fuchsia-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Shirt className="w-4 h-4 text-white" />
            </div>
            <span className="font-heading font-extrabold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-zinc-200 to-zinc-400">
              FitCheck
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-zinc-400">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#try-on" className="hover:text-white transition-colors">Virtual Try-On</a>
            <a href="#stylist" className="hover:text-white transition-colors">AI Stylist</a>
            <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
          </nav>

          <div className="flex items-center gap-4">
            <Link href="/login" className="text-sm font-medium text-zinc-400 hover:text-white transition-colors px-3 py-1.5">
              Sign In
            </Link>
            <Link href="/signup" className="relative group overflow-hidden rounded-full bg-white text-zinc-950 text-sm font-bold px-5 py-2 transition-all hover:scale-105 active:scale-95 shadow-md shadow-white/10 block">
              <span className="relative z-10">Get Started</span>
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-100 to-violet-100 opacity-0 group-hover:opacity-100 transition-opacity" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative max-w-7xl mx-auto px-6 pt-16 pb-24 md:pt-28 md:pb-36 grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
        
        {/* Left Side: Marketing Content */}
        <div className="lg:col-span-7 flex flex-col items-start text-left">
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/30 rounded-full px-3 py-1 text-xs font-semibold text-indigo-300 mb-6"
          >
            <Shirt className="w-3.5 h-3.5" />
            Next-Gen AI Fashion Platform
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="font-heading text-4xl sm:text-5xl md:text-6xl font-black tracking-tight leading-[1.1] mb-6"
          >
            Your Ultimate{' '}
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-purple-400 to-fuchsia-400">
              Virtual Wardrobe
            </span>{' '}
            & AI Stylist
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-base sm:text-lg text-zinc-400 leading-relaxed mb-8 max-w-xl"
          >
            Organize your closet digitially, visualize clothes instantly on custom models using generative Hugging Face, and receive personalized styling advice from Groq. Perfect outfits, generated in seconds.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto"
          >
            <Link href="/signup" className="relative group rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold text-base px-8 py-3.5 flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-indigo-500/20 hover:scale-102 active:scale-98 transition-all">
              Start Styling Now
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            
            <a 
              href="#try-on" 
              className="rounded-full border border-zinc-800 bg-zinc-900/50 hover:bg-zinc-900 text-zinc-300 hover:text-white font-semibold text-base px-8 py-3.5 flex items-center justify-center gap-2 hover:border-zinc-700 transition-all"
            >
              Interactive Demo
            </a>
          </motion.div>

          {/* Social Proof */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.6 }}
            className="mt-12 pt-8 border-t border-zinc-900 flex flex-wrap gap-8 items-center text-zinc-500 text-sm"
          >
            <div className="flex items-center gap-1.5">
              <Check className="w-4 h-4 text-emerald-500" />
              <span>No Credit Card Required</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Check className="w-4 h-4 text-emerald-500" />
              <span>Powered by Groq Llama 3</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Check className="w-4 h-4 text-emerald-500" />
              <span>HD Try-On via Hugging Face</span>
            </div>
          </motion.div>
        </div>

        {/* Right Side: Interactive Mock Try-on Widget */}
        <div id="try-on" className="lg:col-span-5 flex flex-col items-center">
          <div className="relative w-full max-w-[380px] bg-zinc-900/40 border border-zinc-800 rounded-3xl p-6 shadow-2xl backdrop-blur-md">
            
            {/* Widget Header */}
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs font-semibold text-zinc-400">Hugging Face Try-on Sandbox</span>
              </div>
              <span className="text-xs bg-zinc-800 px-2 py-0.5 rounded text-zinc-300">IDM-VTON</span>
            </div>

            {/* Main Preview Model Frame */}
            <div className="relative aspect-[3/4] w-full rounded-2xl bg-zinc-950 overflow-hidden border border-zinc-800/80 flex flex-col justify-center items-center">
              
              {/* Floating Status Indicator */}
              <div className="absolute top-3 right-3 z-10 bg-black/60 backdrop-blur-sm border border-white/10 text-white rounded-full py-1 px-3 text-[10px] flex items-center gap-1.5">
                <Cpu className="w-3 h-3 text-indigo-400" />
                <span>Virtual Fitting Room</span>
              </div>

              {/* Model Canvas with Swapping Garment */}
              <div className="relative w-full h-full flex flex-col items-center justify-between p-8">
                {/* Simulated Head/Shoulders */}
                <div className="w-16 h-16 rounded-full border-2 border-dashed border-zinc-700 flex items-center justify-center text-zinc-500 mt-2 bg-zinc-900/30">
                  <UserIcon className="w-8 h-8" />
                </div>

                {/* Swapping Garment Rendered inside fitting box with AnimatePresence */}
                <div className="flex-1 w-full flex items-center justify-center my-4">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={selectedGarment.id}
                      initial={{ opacity: 0, scale: 0.85, y: 10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.85, y: -10 }}
                      transition={{ duration: 0.35, ease: 'easeOut' }}
                      className={`w-32 h-32 rounded-2xl bg-gradient-to-br ${selectedGarment.bgGradient} flex flex-col items-center justify-center shadow-lg border border-white/5 relative`}
                    >
                      {selectedGarment.svgPath}
                      
                      {/* Sub-label inside preview */}
                      <span className="absolute bottom-2.5 text-[9px] font-extrabold tracking-wider uppercase opacity-85">
                        {selectedGarment.name}
                      </span>
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Lower body placeholder */}
                <div className="w-16 h-14 border-t border-dashed border-zinc-700/60 flex items-center justify-center text-[10px] text-zinc-600">
                  (Pants)
                </div>
              </div>
            </div>

            {/* Selection Carousel */}
            <div className="mt-6">
              <p className="text-xs text-zinc-400 font-semibold mb-3">Select garment to try on:</p>
              <div className="grid grid-cols-4 gap-2">
                {DEMO_GARMENTS.map((garment) => {
                  const isSelected = selectedGarment.id === garment.id
                  return (
                    <button
                      key={garment.id}
                      onClick={() => setSelectedGarment(garment)}
                      className={`relative aspect-square rounded-xl flex items-center justify-center transition-all ${
                        isSelected 
                          ? 'bg-zinc-800 border-2 border-indigo-500 scale-105 shadow-md shadow-indigo-500/10' 
                          : 'bg-zinc-950/60 border border-zinc-800/80 hover:bg-zinc-800/50'
                      }`}
                    >
                      <div className={`p-1 opacity-70 ${isSelected ? 'opacity-100 text-indigo-400' : 'text-zinc-400'}`}>
                        {garment.svgPath}
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Try on callout */}
            <div className="mt-4 pt-4 border-t border-zinc-800/60 flex items-center justify-between text-xs text-zinc-500">
              <span>Selected: <strong className="text-zinc-300">{selectedGarment.name}</strong></span>
              <span className="text-indigo-400 font-semibold">{selectedGarment.category}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid Section */}
      <section id="features" className="max-w-7xl mx-auto px-6 py-24 border-t border-zinc-900 bg-zinc-950 relative">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight mb-4">
            Scaffolded with Modern AI Workflows
          </h2>
          <p className="text-zinc-400 text-base sm:text-lg">
            Experience virtual fitting and style coordination built with cutting-edge SaaS components.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Feature 1 */}
          <div className="bg-zinc-900/30 border border-zinc-800/80 rounded-2xl p-8 hover:border-zinc-700 transition-all hover:bg-zinc-900/50 group">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20 mb-6 group-hover:scale-110 transition-transform">
              <Layers className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold mb-3">Smart Digital Closet</h3>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Upload clothes easily. The app tags, categorizes, and logs styles, colors, and sizing automatically using modern image tagging services.
            </p>
          </div>

          {/* Feature 2 */}
          <div className="bg-zinc-900/30 border border-zinc-800/80 rounded-2xl p-8 hover:border-zinc-700 transition-all hover:bg-zinc-900/50 group">
            <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-400 border border-purple-500/20 mb-6 group-hover:scale-110 transition-transform">
              <Cpu className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold mb-3">AI Virtual Fitting Room</h3>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Leverage state-of-the-art virtual try-on pipelines powered by Hugging Face. See garments drape perfectly over model bodies before styling.
            </p>
          </div>

          {/* Feature 3 */}
          <div className="bg-zinc-900/30 border border-zinc-800/80 rounded-2xl p-8 hover:border-zinc-700 transition-all hover:bg-zinc-900/50 group">
            <div className="w-12 h-12 rounded-xl bg-fuchsia-500/10 flex items-center justify-center text-fuchsia-400 border border-fuchsia-500/20 mb-6 group-hover:scale-110 transition-transform">
              <Shirt className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold mb-3">Groq Llama 3 Personal Stylist</h3>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Get AI styling recommendations customized to your body type, color palette, and local weather. Ready-to-go outfit lookbooks.
            </p>
          </div>
        </div>
      </section>

      {/* Interactive Stylist Section */}
      <section id="stylist" className="max-w-7xl mx-auto px-6 py-24 border-t border-zinc-900 relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
          
          {/* Left: Interactive mock console */}
          <div className="lg:col-span-6 order-2 lg:order-1">
            <div className="w-full bg-zinc-900/40 border border-zinc-800 rounded-3xl p-6 shadow-2xl backdrop-blur-md">
              <div className="flex items-center gap-3 border-b border-zinc-800/85 pb-4 mb-6">
                <div className="w-10 h-10 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20">
                  <Shirt className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-zinc-100">FitCheck AI Stylist</h4>
                  <p className="text-[10px] text-zinc-500">Powered by Groq AI model</p>
                </div>
              </div>

              {/* Quick Prompts */}
              <div className="flex flex-col gap-2.5 mb-6">
                <p className="text-xs text-zinc-400 font-semibold">Ask Groq Stylist:</p>
                {STYLIST_PROMPTS.map((prompt, i) => (
                  <button
                    key={i}
                    onClick={() => handlePromptClick(i)}
                    className={`w-full text-left text-xs p-3.5 rounded-xl border transition-all flex justify-between items-center gap-3 ${
                      activeChatIndex === i
                        ? 'bg-indigo-500/10 border-indigo-500/40 text-indigo-300'
                        : 'bg-zinc-950/40 border-zinc-800 hover:border-zinc-700 text-zinc-300'
                    }`}
                  >
                    <span className="truncate">{prompt.question}</span>
                    <MessageSquare className="w-4 h-4 shrink-0 text-zinc-500" />
                  </button>
                ))}
              </div>

              {/* Response Area */}
              <div className="min-h-[140px] bg-zinc-950/70 border border-zinc-800/80 rounded-2xl p-4 flex flex-col justify-center">
                <AnimatePresence mode="wait">
                  {activeChatIndex === null && (
                    <motion.div
                      key="empty"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="text-center text-xs text-zinc-500 flex flex-col items-center gap-2"
                    >
                      <HelpCircle className="w-8 h-8 text-zinc-700" />
                      <span>Select a style question above to run a simulated Groq advice query.</span>
                    </motion.div>
                  )}

                  {isTyping && (
                    <motion.div
                      key="typing"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex gap-1.5 justify-center items-center"
                    >
                      <div className="w-2.5 h-2.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
                      <div className="w-2.5 h-2.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
                      <div className="w-2.5 h-2.5 bg-indigo-300 rounded-full animate-bounce" />
                    </motion.div>
                  )}

                  {!isTyping && activeChatIndex !== null && (
                    <motion.div
                      key="response"
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="text-xs text-zinc-300 leading-relaxed"
                    >
                      <div className="font-semibold text-indigo-400 mb-1 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                        Groq Styling Advice:
                      </div>
                      <p>{STYLIST_PROMPTS[activeChatIndex].answer}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Right: Text description */}
          <div className="lg:col-span-6 order-1 lg:order-2 flex flex-col items-start text-left">
            <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center text-violet-400 border border-violet-500/20 mb-6">
              <Shirt className="w-5 h-5" />
            </div>
            <h3 className="font-heading text-3xl font-bold tracking-tight mb-4">
              Real-time Stylist Co-Pilot
            </h3>
            <p className="text-zinc-400 text-sm sm:text-base leading-relaxed mb-6">
              FitCheck compiles metadata of all uploaded garments—such as fabrics, fits, colors, and cuts—and forwards it with structured styling guides to the Groq LLM. 
            </p>
            <ul className="flex flex-col gap-3.5 text-xs text-zinc-300">
              <li className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-indigo-500/10 text-indigo-400 flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3" />
                </div>
                <span>Outfit recommendation logic maps items to visual templates</span>
              </li>
              <li className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-indigo-500/10 text-indigo-400 flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3" />
                </div>
                <span>Weather and event integrations personalize suggestions</span>
              </li>
              <li className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-indigo-500/10 text-indigo-400 flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3" />
                </div>
                <span>Automatic closet analysis outputs capsule guides</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="max-w-7xl mx-auto px-6 py-24 border-t border-zinc-900 bg-zinc-950/20 relative">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight mb-4">
            Simple, Transparent Pricing
          </h2>
          <p className="text-zinc-400 text-base sm:text-lg">
            Choose the fit that suits your wardrobe requirements.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Plan 1: Free */}
          <div className="bg-zinc-900/30 border border-zinc-800 rounded-3xl p-8 flex flex-col justify-between hover:border-zinc-700 transition-all hover:scale-[1.01]">
            <div>
              <span className="text-xs font-semibold text-zinc-400 tracking-wider uppercase">Basic Tier</span>
              <div className="flex items-baseline gap-1.5 mt-2 mb-6">
                <span className="text-4xl font-black font-heading">₹0</span>
                <span className="text-zinc-500 text-xs font-semibold">/ forever</span>
              </div>
              <p className="text-sm text-zinc-400 mb-8">
                For casual fashion enthusiasts getting their closet organized digitally.
              </p>
              
              <ul className="flex flex-col gap-4 text-xs text-zinc-300 mb-8">
                <li className="flex items-center gap-3">
                  <Check className="w-4 h-4 text-indigo-400 shrink-0" />
                  <span>Up to 30 digital wardrobe items</span>
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-4 h-4 text-indigo-400 shrink-0" />
                  <span>3 free AI Virtual Try-Ons per month</span>
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-4 h-4 text-indigo-400 shrink-0" />
                  <span>Standard Groq wardrobe styling advice</span>
                </li>
              </ul>
            </div>
            
            <Link href="/signup" className="w-full rounded-2xl bg-zinc-800 hover:bg-zinc-750 text-white font-bold text-xs py-3.5 transition-colors border border-zinc-700 text-center block">
              Get Started Free
            </Link>
          </div>

          {/* Plan 2: Pro */}
          <div className="bg-zinc-900/30 border-2 border-indigo-500 rounded-3xl p-8 flex flex-col justify-between relative overflow-hidden hover:scale-[1.01] transition-all shadow-xl shadow-indigo-500/5">
            <div className="absolute top-4 right-4 bg-indigo-500 text-white text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full tracking-wider">
              Popular
            </div>
            <div>
              <span className="text-xs font-semibold text-indigo-400 tracking-wider uppercase">Stylist Pro</span>
              <div className="flex items-baseline gap-1.5 mt-2 mb-6">
                <span className="text-4xl font-black font-heading">₹399</span>
                <span className="text-zinc-500 text-xs font-semibold">/ month</span>
              </div>
              <p className="text-sm text-zinc-400 mb-8">
                For individuals seeking full closets and unlimited outfit recommendations.
              </p>
              
              <ul className="flex flex-col gap-4 text-xs text-zinc-300 mb-8">
                <li className="flex items-center gap-3">
                  <Check className="w-4 h-4 text-indigo-400 shrink-0" />
                  <span className="font-semibold text-white">Unlimited closet size & uploads</span>
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-4 h-4 text-indigo-400 shrink-0" />
                  <span className="font-semibold text-white">Unlimited HD AI Virtual Try-Ons</span>
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-4 h-4 text-indigo-400 shrink-0" />
                  <span>Priority access to advanced Groq models</span>
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-4 h-4 text-indigo-400 shrink-0" />
                  <span>Smart outfit generator & custom lookbooks</span>
                </li>
              </ul>
            </div>
            
            <div className="mt-auto">
              <button 
                onClick={() => setIsPaymentModalOpen(true)}
                className="w-full rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs py-3.5 transition-all shadow-lg shadow-indigo-500/25 text-center block mb-3"
              >
                Purchase Stylist Pro
              </button>
              <div className="flex flex-col items-center gap-1.5 text-[10px] text-zinc-500 font-medium">
                <span>Secure payment options:</span>
                <div className="flex items-center gap-2">
                  <div className="px-2 py-0.5 border border-zinc-800 rounded bg-zinc-950/50">UPI</div>
                  <div className="px-2 py-0.5 border border-zinc-800 rounded bg-zinc-950/50">Cards</div>
                  <div className="px-2 py-0.5 border border-zinc-800 rounded bg-zinc-950/50">Netbanking</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-900 bg-zinc-950 py-12 text-center text-zinc-500 text-xs">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center">
              <Shirt className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-heading font-extrabold text-sm text-zinc-300">FitCheck</span>
          </div>
          <div>
            &copy; {new Date().getFullYear()} FitCheck Inc. All rights reserved.
          </div>
          <div className="flex gap-4">
            <a href="#" className="hover:text-zinc-300 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-zinc-300 transition-colors">Terms of Service</a>
          </div>
        </div>
      </footer>

      {/* Payment Modal */}
      <AnimatePresence>
        {isPaymentModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsPaymentModalOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative w-full max-w-sm bg-zinc-950 border border-zinc-800 rounded-3xl p-6 shadow-2xl overflow-hidden"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold text-zinc-100">Select Payment Method</h3>
                <button onClick={() => setIsPaymentModalOpen(false)} className="p-2 hover:bg-zinc-900 rounded-full text-zinc-400 transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>
              
              <div className="space-y-3">
                <button 
                  disabled={isProcessingPayment}
                  onClick={handlePayment} 
                  className="w-full flex items-center justify-between p-4 rounded-2xl border border-zinc-800 hover:border-indigo-500 hover:bg-indigo-500/5 transition-all group disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-zinc-900 flex items-center justify-center text-zinc-400 group-hover:text-indigo-400 group-hover:bg-indigo-500/10 transition-colors">
                      <Smartphone className="w-5 h-5" />
                    </div>
                    <div className="text-left">
                      <div className="font-bold text-sm text-zinc-200">UPI</div>
                      <div className="text-xs text-zinc-500">Google Pay, PhonePe, Paytm</div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-zinc-600 group-hover:text-indigo-400" />
                </button>

                <button 
                  disabled={isProcessingPayment}
                  onClick={handlePayment} 
                  className="w-full flex items-center justify-between p-4 rounded-2xl border border-zinc-800 hover:border-indigo-500 hover:bg-indigo-500/5 transition-all group disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-zinc-900 flex items-center justify-center text-zinc-400 group-hover:text-indigo-400 group-hover:bg-indigo-500/10 transition-colors">
                      <CreditCard className="w-5 h-5" />
                    </div>
                    <div className="text-left">
                      <div className="font-bold text-sm text-zinc-200">Credit / Debit Card</div>
                      <div className="text-xs text-zinc-500">Visa, Mastercard, RuPay</div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-zinc-600 group-hover:text-indigo-400" />
                </button>

                <button 
                  disabled={isProcessingPayment}
                  onClick={handlePayment} 
                  className="w-full flex items-center justify-between p-4 rounded-2xl border border-zinc-800 hover:border-indigo-500 hover:bg-indigo-500/5 transition-all group disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-zinc-900 flex items-center justify-center text-zinc-400 group-hover:text-indigo-400 group-hover:bg-indigo-500/10 transition-colors">
                      <Building className="w-5 h-5" />
                    </div>
                    <div className="text-left">
                      <div className="font-bold text-sm text-zinc-200">Netbanking</div>
                      <div className="text-xs text-zinc-500">All major Indian banks</div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-zinc-600 group-hover:text-indigo-400" />
                </button>
              </div>

              <div className="mt-6 pt-4 border-t border-zinc-900 text-center text-xs text-zinc-500 flex items-center justify-center gap-2">
                {isProcessingPayment ? (
                  <span className="animate-pulse">Loading secure checkout...</span>
                ) : (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Secure encrypted payment</span>
                  </>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
