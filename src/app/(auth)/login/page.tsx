'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { createClient } from '@/lib/supabase/client'
import { Shirt, AlertCircle, Loader2, ArrowRight, Mail, Key } from "lucide-react"

const passwordSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
})

const magicLinkSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
})

type PasswordForm = z.infer<typeof passwordSchema>
type MagicLinkForm = z.infer<typeof magicLinkSchema>

export default function LoginPage() {
  const router = useRouter()
  const supabase = createClient()
  const [activeTab, setActiveTab] = useState<'password' | 'magic-link'>('password')
  const [error, setError] = useState<string | null>(null)
  const [magicLinkSent, setMagicLinkSent] = useState<boolean>(false)
  const [isLoading, setIsLoading] = useState<boolean>(false)

  // Form for Password Sign In
  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    formState: { errors: passwordErrors },
  } = useForm<PasswordForm>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { email: '', password: '' },
  })

  // Form for Magic Link Sign In
  const {
    register: registerMagic,
    handleSubmit: handleMagicSubmit,
    formState: { errors: magicErrors },
  } = useForm<MagicLinkForm>({
    resolver: zodResolver(magicLinkSchema),
    defaultValues: { email: '' },
  })

  // Submit Password Sign In
  const onPasswordLogin = async (values: PasswordForm) => {
    setIsLoading(true)
    setError(null)
    try {
      const { error: loginError } = await supabase.auth.signInWithPassword({
        email: values.email,
        password: values.password,
      })

      if (loginError) throw loginError

      router.push('/dashboard')
      router.refresh()
    } catch (err: any) {
      setError(err.message || 'Invalid email or password')
      setIsLoading(false)
    }
  }

  // Submit Magic Link Sign In
  const onMagicLinkLogin = async (values: MagicLinkForm) => {
    setIsLoading(true)
    setError(null)
    try {
      const { error: magicError } = await supabase.auth.signInWithOtp({
        email: values.email,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/onboarding`,
        },
      })

      if (magicError) throw magicError

      setMagicLinkSent(true)
    } catch (err: any) {
      setError(err.message || 'Could not send magic link')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex-1 flex flex-col justify-center items-center px-6 py-12 relative min-h-screen bg-zinc-950 font-sans">
      
      {/* Decorative Glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[400px] h-[400px] bg-indigo-500/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="w-full max-w-md">
        
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <Link href="/" className="flex items-center gap-2 mb-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Shirt className="w-5 h-5 text-white" />
            </div>
            <span className="font-heading font-extrabold text-2xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-zinc-400">
              FitCheck
            </span>
          </Link>
          <h2 className="text-zinc-400 text-xs font-semibold uppercase tracking-wider">
            Sign In to Your Stylist Hub
          </h2>
        </div>

        {/* Auth Box */}
        <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-3xl p-8 backdrop-blur-md shadow-2xl relative overflow-hidden">
          
          <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-indigo-500/20 to-transparent" />

          {/* Custom Tabs */}
          <div className="flex bg-zinc-950/60 p-1 rounded-xl border border-zinc-800/60 mb-6">
            <button
              onClick={() => {
                setActiveTab('password')
                setError(null)
              }}
              className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-semibold rounded-lg transition-all ${
                activeTab === 'password'
                  ? 'bg-zinc-800 text-white shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Key className="w-3.5 h-3.5" />
              Password
            </button>
            <button
              onClick={() => {
                setActiveTab('magic-link')
                setError(null)
              }}
              className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-semibold rounded-lg transition-all ${
                activeTab === 'magic-link'
                  ? 'bg-zinc-800 text-white shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Mail className="w-3.5 h-3.5" />
              Magic Link
            </button>
          </div>

          {error && (
            <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-3 flex items-start gap-2.5 text-xs text-rose-300 mb-5 animate-shake">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {activeTab === 'password' ? (
            <form onSubmit={handlePasswordSubmit(onPasswordLogin)} className="space-y-5">
              {/* Email */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-zinc-400">Email Address</label>
                <input
                  type="email"
                  placeholder="alex@example.com"
                  disabled={isLoading}
                  {...registerPassword('email')}
                  className={`w-full bg-zinc-950/60 border rounded-xl px-4 py-2.5 text-sm text-white placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all ${
                    passwordErrors.email ? 'border-rose-500/50' : 'border-zinc-800 hover:border-zinc-700'
                  }`}
                />
                {passwordErrors.email && (
                  <p className="text-[11px] text-rose-400">{passwordErrors.email.message}</p>
                )}
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-semibold text-zinc-400">Password</label>
                  <button
                    type="button"
                    onClick={() => setActiveTab('magic-link')}
                    className="text-[10px] text-indigo-400 hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <input
                  type="password"
                  placeholder="••••••••"
                  disabled={isLoading}
                  {...registerPassword('password')}
                  className={`w-full bg-zinc-950/60 border rounded-xl px-4 py-2.5 text-sm text-white placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all ${
                    passwordErrors.password ? 'border-rose-500/50' : 'border-zinc-800 hover:border-zinc-700'
                  }`}
                />
                {passwordErrors.password && (
                  <p className="text-[11px] text-rose-400">{passwordErrors.password.message}</p>
                )}
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs shadow-lg shadow-indigo-500/10 hover:scale-[1.01] active:scale-[0.99] transition-all disabled:opacity-50 disabled:pointer-events-none"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Signing In...
                  </>
                ) : (
                  <>
                    Sign In
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          ) : (
            <div className="space-y-5">
              {magicLinkSent ? (
                <div className="text-center py-4">
                  <div className="w-12 h-12 rounded-full bg-indigo-500/10 text-indigo-400 flex items-center justify-center mx-auto mb-4 border border-indigo-500/20">
                    <Mail className="w-6 h-6 animate-bounce" />
                  </div>
                  <h3 className="font-heading text-lg font-bold text-white mb-2">Check your inbox</h3>
                  <p className="text-sm text-zinc-400 leading-relaxed">
                    We sent a secure sign-in link to your email. Click it to log in automatically.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleMagicSubmit(onMagicLinkLogin)} className="space-y-5">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-400">Email Address</label>
                    <input
                      type="email"
                      placeholder="alex@example.com"
                      disabled={isLoading}
                      {...registerMagic('email')}
                      className={`w-full bg-zinc-950/60 border rounded-xl px-4 py-2.5 text-sm text-white placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all ${
                        magicErrors.email ? 'border-rose-500/50' : 'border-zinc-800 hover:border-zinc-700'
                      }`}
                    />
                    {magicErrors.email && (
                      <p className="text-[11px] text-rose-400">{magicErrors.email.message}</p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs shadow-lg shadow-indigo-500/10 hover:scale-[1.01] active:scale-[0.99] transition-all disabled:opacity-50 disabled:pointer-events-none"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Sending Link...
                      </>
                    ) : (
                      <>
                        Send Magic Link
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          )}

          <div className="text-center text-xs text-zinc-500 mt-6 pt-6 border-t border-zinc-850">
            Don't have an account?{' '}
            <Link href="/signup" className="text-indigo-400 hover:underline">
              Sign up
            </Link>
          </div>

        </div>

      </div>
    </div>
  )
}
