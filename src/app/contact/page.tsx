'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion, AnimatePresence } from 'framer-motion'
import { Shirt, MessageSquare, CheckCircle2, User, Mail, Tag, ShieldAlert, Send, Loader2 } from "lucide-react"


import Link from 'next/link'

const contactFormSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  subject: z.string().min(5, 'Subject must be at least 5 characters'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
})

type ContactFormValues = z.infer<typeof contactFormSchema>

export default function ContactPage() {
  const [isSubmitSuccessful, setIsSubmitSuccessful] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
  })

  const onSubmit = async (data: ContactFormValues) => {
    setServerError(null)
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}))
        throw new Error(errorData.error || 'Failed to submit contact form')
      }

      setIsSubmitSuccessful(true)
      reset()
    } catch (err: any) {
      console.error(err)
      setServerError(err.message || 'An error occurred. Please try again.')
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 font-sans flex flex-col justify-between relative overflow-hidden">
      
      {/* Decorative Glows */}
      <div className="absolute top-1/4 left-1/4 w-[450px] h-[450px] bg-indigo-500/5 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[450px] h-[450px] bg-purple-500/5 rounded-full blur-[140px] pointer-events-none" />

      {/* Navigation Header */}
      <header className="max-w-6xl mx-auto w-full px-6 py-6 flex justify-between items-center relative z-10">
        <Link href="/" className="font-heading text-xl font-black text-white flex items-center gap-2">
          <Shirt className="w-5 h-5 text-indigo-400" />
          FitCheck
        </Link>
        <Link 
          href="/login" 
          className="bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-350 hover:text-white text-xs font-bold py-2.5 px-5 rounded-xl transition-all"
        >
          Sign In
        </Link>
      </header>

      {/* Main Form Section */}
      <main className="flex-1 flex items-center justify-center px-6 py-12 relative z-10">
        <div className="w-full max-w-lg">
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-zinc-900/40 border border-zinc-850 rounded-3xl p-8 backdrop-blur-md shadow-2xl space-y-6"
          >
            {/* Header info */}
            <div className="space-y-2 text-center md:text-left">
              <h1 className="font-heading text-2xl font-black text-white flex items-center justify-center md:justify-start gap-2">
                <MessageSquare className="w-6 h-6 text-indigo-400" />
                Contact Our Stylists
              </h1>
              <p className="text-xs text-zinc-400">
                Have questions about our AI recommendations, try-on credits, or want styling collaborations? Drop us a note!
              </p>
            </div>

            <AnimatePresence mode="wait">
              {isSubmitSuccessful ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="text-center py-8 space-y-4"
                >
                  <div className="w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center text-emerald-400 mx-auto">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-zinc-100">Message Received!</h3>
                    <p className="text-xs text-zinc-500 max-w-sm mx-auto">
                      Thank you for contacting FitCheck. One of our support representatives or stylists will reply to your registered email shortly.
                    </p>
                  </div>
                  <button
                    onClick={() => setIsSubmitSuccessful(false)}
                    className="w-full bg-zinc-850 hover:bg-zinc-755 border border-zinc-800 text-white font-bold py-2.5 rounded-xl text-xs transition-all mt-4"
                  >
                    Send Another Message
                  </button>
                </motion.div>
              ) : (
                <motion.form
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onSubmit={handleSubmit(onSubmit)}
                  className="space-y-4"
                >
                  {/* Name field */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-400 flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-zinc-555" />
                      Full Name
                    </label>
                    <input
                      type="text"
                      placeholder="Jane Doe"
                      {...register('name')}
                      className={`w-full bg-zinc-950 border rounded-xl px-4 py-2.5 text-xs text-white placeholder-zinc-650 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all ${
                        errors.name ? 'border-rose-500/60 focus:ring-rose-500' : 'border-zinc-850'
                      }`}
                    />
                    {errors.name && (
                      <p className="text-[10px] text-rose-400 mt-0.5">{errors.name.message}</p>
                    )}
                  </div>

                  {/* Email field */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-400 flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-zinc-555" />
                      Email Address
                    </label>
                    <input
                      type="email"
                      placeholder="jane.doe@example.com"
                      {...register('email')}
                      className={`w-full bg-zinc-950 border rounded-xl px-4 py-2.5 text-xs text-white placeholder-zinc-650 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all ${
                        errors.email ? 'border-rose-500/60 focus:ring-rose-500' : 'border-zinc-850'
                      }`}
                    />
                    {errors.email && (
                      <p className="text-[10px] text-rose-400 mt-0.5">{errors.email.message}</p>
                    )}
                  </div>

                  {/* Subject field */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-400 flex items-center gap-1.5">
                      <Tag className="w-3.5 h-3.5 text-zinc-555" />
                      Subject
                    </label>
                    <input
                      type="text"
                      placeholder="How can we help you?"
                      {...register('subject')}
                      className={`w-full bg-zinc-950 border rounded-xl px-4 py-2.5 text-xs text-white placeholder-zinc-650 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all ${
                        errors.subject ? 'border-rose-500/60 focus:ring-rose-500' : 'border-zinc-850'
                      }`}
                    />
                    {errors.subject && (
                      <p className="text-[10px] text-rose-400 mt-0.5">{errors.subject.message}</p>
                    )}
                  </div>

                  {/* Message field */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-400 flex items-center gap-1.5">
                      <MessageSquare className="w-3.5 h-3.5 text-zinc-555" />
                      Message
                    </label>
                    <textarea
                      placeholder="Type your message here..."
                      rows={4}
                      {...register('message')}
                      className={`w-full bg-zinc-950 border rounded-xl p-3.5 text-xs text-white placeholder-zinc-650 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all resize-none ${
                        errors.message ? 'border-rose-500/60 focus:ring-rose-500' : 'border-zinc-850'
                      }`}
                    />
                    {errors.message && (
                      <p className="text-[10px] text-rose-400 mt-0.5">{errors.message.message}</p>
                    )}
                  </div>

                  {serverError && (
                    <div className="p-3.5 bg-rose-500/10 border border-rose-500/25 rounded-xl flex items-center gap-2 text-rose-400 text-xs mt-2">
                      <ShieldAlert className="w-4 h-4 shrink-0" />
                      <span>{serverError}</span>
                    </div>
                  )}

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full flex h-11 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs transition-all shadow-lg shadow-indigo-500/10 disabled:opacity-40"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Sending Message...
                      </>
                    ) : (
                      <>
                        Send Message
                        <Send className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </motion.form>
              )}
            </AnimatePresence>

          </motion.div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 border-t border-zinc-900/40 text-center text-[10px] text-zinc-600 relative z-10">
        © 2026 FitCheck Inc. All rights reserved.
      </footer>

    </div>
  )
}
