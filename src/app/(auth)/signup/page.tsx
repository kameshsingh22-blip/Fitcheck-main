'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { createClient } from '@/lib/supabase/client'
import { Shirt, AlertCircle, Loader2, ArrowRight } from "lucide-react"

const signUpSchema = z.object({
  fullName: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

type SignUpForm = z.infer<typeof signUpSchema>

export default function SignUpPage() {
  const router = useRouter()
  const supabase = createClient()
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<boolean>(false)
  const [isLoading, setIsLoading] = useState<boolean>(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignUpForm>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
    },
  })

  const onSubmit = async (values: SignUpForm) => {
    setIsLoading(true)
    setError(null)

    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: values.email,
        password: values.password,
        options: {
          data: {
            full_name: values.fullName,
          },
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/onboarding`,
        },
      })

      if (signUpError) throw signUpError

      if (data.session) {
        // Automatically logged in (email confirmation disabled in Supabase)
        router.push('/onboarding')
        router.refresh()
      } else {
        // Email confirmation enabled
        setSuccess(true)
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred during sign up')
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
            Create Your Fashion Account
          </h2>
        </div>

        {/* Auth Box */}
        <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-3xl p-8 backdrop-blur-md shadow-2xl relative overflow-hidden">
          
          <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-indigo-500/20 to-transparent" />

          {success ? (
            <div className="text-center py-6">
              <div className="w-12 h-12 rounded-full bg-indigo-500/10 text-indigo-400 flex items-center justify-center mx-auto mb-4 border border-indigo-500/20">
                <Shirt className="w-6 h-6 animate-pulse" />
              </div>
              <h3 className="font-heading text-lg font-bold text-white mb-2">Check your email</h3>
              <p className="text-sm text-zinc-400 leading-relaxed mb-6">
                We sent a confirmation link to your email. Click it to activate your account and start your stylist onboarding.
              </p>
              <Link
                href="/login"
                className="inline-flex w-full items-center justify-center rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-bold py-3 transition-colors border border-zinc-700"
              >
                Go to Login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              
              {error && (
                <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-3 flex items-start gap-2.5 text-xs text-rose-300">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {/* Full Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-zinc-400">Full Name</label>
                <input
                  type="text"
                  placeholder="Alex Carter"
                  disabled={isLoading}
                  {...register('fullName')}
                  className={`w-full bg-zinc-950/60 border rounded-xl px-4 py-2.5 text-sm text-white placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all ${
                    errors.fullName ? 'border-rose-500/50' : 'border-zinc-800 hover:border-zinc-700'
                  }`}
                />
                {errors.fullName && (
                  <p className="text-[11px] text-rose-400">{errors.fullName.message}</p>
                )}
              </div>

              {/* Email */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-zinc-400">Email Address</label>
                <input
                  type="email"
                  placeholder="alex@example.com"
                  disabled={isLoading}
                  {...register('email')}
                  className={`w-full bg-zinc-950/60 border rounded-xl px-4 py-2.5 text-sm text-white placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all ${
                    errors.email ? 'border-rose-500/50' : 'border-zinc-800 hover:border-zinc-700'
                  }`}
                />
                {errors.email && (
                  <p className="text-[11px] text-rose-400">{errors.email.message}</p>
                )}
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-zinc-400">Password</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  disabled={isLoading}
                  {...register('password')}
                  className={`w-full bg-zinc-950/60 border rounded-xl px-4 py-2.5 text-sm text-white placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all ${
                    errors.password ? 'border-rose-500/50' : 'border-zinc-800 hover:border-zinc-700'
                  }`}
                />
                {errors.password && (
                  <p className="text-[11px] text-rose-400">{errors.password.message}</p>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs shadow-lg shadow-indigo-500/10 hover:scale-[1.01] active:scale-[0.99] transition-all disabled:opacity-50 disabled:pointer-events-none"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Creating Account...
                  </>
                ) : (
                  <>
                    Sign Up
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <div className="text-center text-xs text-zinc-500 mt-4">
                Already have an account?{' '}
                <Link href="/login" className="text-indigo-400 hover:underline">
                  Log in
                </Link>
              </div>

            </form>
          )}

        </div>

      </div>
    </div>
  )
}
