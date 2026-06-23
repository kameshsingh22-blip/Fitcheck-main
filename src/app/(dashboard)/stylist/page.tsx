'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { useChat, Message } from '@/hooks/useChat'
import { useAuth } from '@/components/layout/SessionProvider'
import { createClient } from '@/lib/supabase/client'
import { Shirt, Send, Trash2, User, UserPlus, MessageSquare, ChevronRight, RefreshCw, Info } from "lucide-react"

const SUGGESTED_PROMPTS = [
  'What should I wear for a job interview?',
  'Build a capsule wardrobe for my body type',
  'What colors suit my skin tone?'
]

export default function StylistChatPage() {
  const { user } = useAuth()
  const supabase = createClient()
  const { messages, isLoading, error, sendMessage, clearChat } = useChat()
  const [profile, setProfile] = useState<any>(null)
  const [isProfileLoading, setIsProfileLoading] = useState(true)
  const [input, setInput] = useState('')
  
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Fetch profile details on load
  useEffect(() => {
    async function loadProfile() {
      if (!user) return
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single()

        if (!error) {
          setProfile(data)
        }
      } catch (err) {
        console.error(err)
      } finally {
        setIsProfileLoading(false)
      }
    }
    loadProfile()
  }, [user, supabase])

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  const handleSend = async () => {
    const trimmed = input.trim()
    if (!trimmed || isLoading) return
    setInput('')
    await sendMessage(trimmed)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleSuggestClick = (prompt: string) => {
    if (isLoading) return
    sendMessage(prompt)
  }

  return (
    <div className="flex-1 flex flex-col lg:flex-row h-[calc(100vh-4rem)] bg-zinc-950 font-sans overflow-hidden">
      
      {/* Left Pane: Style Profile Summary (Desktop Only) */}
      <aside className="hidden lg:flex flex-col w-80 border-r border-zinc-900 bg-zinc-950 p-6 overflow-y-auto shrink-0 justify-between">
        <div className="space-y-6">
          <div className="flex items-center gap-2 pb-4 border-b border-zinc-900">
            <div className="w-9 h-9 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <Shirt className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Active Style Profile</h3>
              <p className="text-[10px] text-zinc-500">Auto-injected into Groq</p>
            </div>
          </div>

          {isProfileLoading ? (
            <div className="flex items-center gap-2.5 text-xs text-zinc-500">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-400" />
              <span>Loading profile details...</span>
            </div>
          ) : profile ? (
            <div className="space-y-4 text-xs text-zinc-400">
              {/* Body shape & Skin Tone */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="bg-zinc-900/40 border border-zinc-850 rounded-xl p-3">
                  <span className="block text-[9px] font-extrabold text-zinc-500 uppercase tracking-wide">Body Shape</span>
                  <span className="font-bold text-zinc-200 mt-1 block">{profile.body_shape || 'Not set'}</span>
                </div>
                <div className="bg-zinc-900/40 border border-zinc-850 rounded-xl p-3">
                  <span className="block text-[9px] font-extrabold text-zinc-500 uppercase tracking-wide">Skin Tone</span>
                  <span className="font-bold text-zinc-200 mt-1 block">{profile.skin_tone || 'Not set'}</span>
                </div>
              </div>

              {/* Age & Gender */}
              <div className="bg-zinc-900/40 border border-zinc-850 rounded-xl p-3.5 space-y-2.5">
                <div className="flex justify-between">
                  <span className="text-zinc-500 font-semibold">Gender:</span>
                  <span className="text-zinc-200 font-bold">{profile.gender || 'Not set'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500 font-semibold">Age Range:</span>
                  <span className="text-zinc-200 font-bold">{profile.age || 'Not set'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500 font-semibold">Budget:</span>
                  <span className="text-zinc-200 font-bold">₹{profile.budget_min} — ₹{profile.budget_max}</span>
                </div>
              </div>

              {/* Colors */}
              <div className="bg-zinc-900/40 border border-zinc-850 rounded-xl p-3.5 space-y-3">
                <div>
                  <span className="block text-[9px] font-extrabold text-zinc-500 uppercase tracking-wide mb-1.5">Preferred Colors</span>
                  <div className="flex flex-wrap gap-1">
                    {profile.preferred_colors?.length > 0 ? (
                      profile.preferred_colors.map((c: string) => (
                        <span key={c} className="bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 px-2 py-0.5 rounded text-[10px]">{c}</span>
                      ))
                    ) : (
                      <span className="text-zinc-650">None selected</span>
                    )}
                  </div>
                </div>
                <div>
                  <span className="block text-[9px] font-extrabold text-zinc-500 uppercase tracking-wide mb-1.5">Disliked Colors</span>
                  <div className="flex flex-wrap gap-1">
                    {profile.disliked_colors?.length > 0 ? (
                      profile.disliked_colors.map((c: string) => (
                        <span key={c} className="bg-rose-500/10 text-rose-300 border border-rose-500/20 px-2 py-0.5 rounded text-[10px]">{c}</span>
                      ))
                    ) : (
                      <span className="text-zinc-650">None selected</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Goals */}
              <div className="bg-zinc-900/40 border border-zinc-850 rounded-xl p-3.5">
                <span className="block text-[9px] font-extrabold text-zinc-500 uppercase tracking-wide mb-1">Styling Goals</span>
                <p className="text-[11px] leading-relaxed text-zinc-350 italic">
                  "{profile.style_goals || 'No goals specified yet.'}"
                </p>
              </div>
            </div>
          ) : (
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4 text-xs text-amber-300">
              <span className="font-bold block mb-1">Onboarding Incomplete</span>
              <p className="mb-3">Complete your fashion profile to personalize AI styling recommendations.</p>
              <Link href="/onboarding" className="inline-flex items-center gap-1 bg-amber-500 text-zinc-950 font-bold px-3 py-1.5 rounded-lg text-[10px] hover:bg-amber-450 transition-colors">
                Complete Onboarding
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </div>

        {/* Clear Chat Button */}
        {messages.length > 0 && (
          <button
            onClick={clearChat}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-zinc-850 hover:bg-zinc-900/60 hover:text-white transition-all text-xs font-semibold text-zinc-400"
          >
            <Trash2 className="w-4 h-4" />
            Clear Conversation
          </button>
        )}
      </aside>

      {/* Right Pane: Main Chat Area */}
      <main className="flex-1 flex flex-col h-full bg-zinc-950 justify-between">
        
        {/* Mobile Header / Quick Controls */}
        <div className="lg:hidden flex items-center justify-between px-6 h-14 border-b border-zinc-900 shrink-0">
          <div className="flex items-center gap-1.5">
            <Shirt className="w-4 h-4 text-indigo-400" />
            <span className="text-xs font-bold text-white">AI Stylist Chat</span>
          </div>
          {messages.length > 0 && (
            <button onClick={clearChat} className="p-2 text-zinc-500 hover:text-white transition-colors">
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Messages Feed */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          <AnimatePresence initial={false}>
            {messages.length === 0 ? (
              <motion.div
                key="empty-state"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="h-full flex flex-col justify-center items-center max-w-lg mx-auto text-center"
              >
                <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20 mb-6 shadow-xl shadow-indigo-500/5">
                  <Shirt className="w-7 h-7" />
                </div>
                <h2 className="font-heading text-xl font-black text-white mb-2">Ask Your Fashion Stylist</h2>
                <p className="text-xs text-zinc-400 leading-relaxed mb-8">
                  Get personalized styling recommendations based on your body shape, color palette, and goals. Ask anything or click a prompt below:
                </p>
                
                <div className="w-full flex flex-col gap-2">
                  {SUGGESTED_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      onClick={() => handleSuggestClick(prompt)}
                      className="w-full text-left text-xs p-4 rounded-2xl bg-zinc-900/40 border border-zinc-850 hover:border-zinc-700 text-zinc-300 hover:text-white flex justify-between items-center transition-all group"
                    >
                      <span>{prompt}</span>
                      <ChevronRight className="w-4 h-4 text-zinc-500 group-hover:translate-x-0.5 transition-transform" />
                    </button>
                  ))}
                </div>
              </motion.div>
            ) : (
              <div className="max-w-3xl mx-auto space-y-4">
                {messages.map((msg) => {
                  const isUser = msg.role === 'user'
                  return (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.25 }}
                      className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl p-4 text-sm leading-relaxed shadow-sm ${
                          isUser
                            ? 'bg-indigo-650 text-white rounded-br-none'
                            : 'bg-white text-zinc-900 rounded-bl-none'
                        }`}
                      >
                        <p className="whitespace-pre-line">{msg.content || '...'}</p>
                        <span
                          className={`block text-[9px] mt-2 font-medium ${
                            isUser ? 'text-indigo-200' : 'text-zinc-400'
                          }`}
                        >
                          {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </motion.div>
                  )
                })}

                {/* Loading typing indicator */}
                {isLoading && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex justify-start"
                  >
                    <div className="bg-white text-zinc-900 rounded-2xl rounded-bl-none p-4 shadow-sm flex items-center gap-1.5 min-w-[70px] justify-center">
                      <div className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
                      <div className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
                      <div className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-bounce" />
                    </div>
                  </motion.div>
                )}

                {error && (
                  <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-3 flex items-start gap-2.5 text-xs text-rose-300 max-w-md mx-auto">
                    <Info className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}
              </div>
            )}
          </AnimatePresence>
          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <div className="border-t border-zinc-900 px-6 py-4 bg-zinc-950 shrink-0">
          <div className="max-w-3xl mx-auto flex items-end gap-2.5 bg-zinc-900/60 border border-zinc-800 rounded-2xl p-2.5">
            <textarea
              placeholder="Ask for outfit coordinates, styling tips..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isLoading}
              rows={1}
              className="flex-1 bg-transparent border-0 resize-none outline-none py-1.5 px-2 text-sm text-white placeholder-zinc-500 max-h-32 focus:ring-0 focus:outline-none"
              style={{ height: 'auto' }}
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              className="w-9 h-9 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white flex items-center justify-center transition-all disabled:opacity-30 shrink-0 shadow-lg shadow-indigo-500/10 hover:scale-102 active:scale-98"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>

      </main>

    </div>
  )
}
