'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '@/components/layout/SessionProvider'
import { createClient } from '@/lib/supabase/client'
import ImageUpload from '@/components/ui/ImageUpload'
import { UploadCloud, Trash2, Shirt, Download, History, Info, Loader2, User, Image as ImageIcon, CheckCircle, AlertCircle } from "lucide-react"

interface TryOnResult {
  id: string
  person_image_url: string
  garment_image_url: string
  result_image_url: string
  status: string
  created_at: string
}

export default function TryOnPage() {
  const { user } = useAuth()
  const supabase = createClient()

  // Cloudinary image URL states
  const [personUrl, setPersonUrl] = useState('')
  const [garmentUrl, setGarmentUrl] = useState('')

  // Processing states
  const [isLoading, setIsLoading] = useState(false)
  const [resultImage, setResultImage] = useState<string | null>(null)
  const [isDemoMode, setIsDemoMode] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  // History states
  const [history, setHistory] = useState<TryOnResult[]>([])
  const [isHistoryLoading, setIsHistoryLoading] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  // Load history on mount
  useEffect(() => {
    if (user) {
      loadHistory()
    }
  }, [user])

  const loadHistory = async () => {
    if (!user) return
    setIsHistoryLoading(true)
    try {
      const { data, error } = await supabase
        .from('try_on_results')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (error) throw error
      if (data) setHistory(data)
    } catch (err: any) {
      console.error('Error loading VTON history:', err)
    } finally {
      setIsHistoryLoading(false)
    }
  }

  // Submit try-on request
  const handleSubmit = async () => {
    if (isLoading) return
    setIsLoading(true)
    setError(null)
    setResultImage(null)

    try {
      const response = await fetch('/api/tryon', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          person_image_url: personUrl,
          garment_image_url: garmentUrl,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || 'Failed to process try-on')
      }

      const data = await response.json()
      setResultImage(data.result_image_url)
      setIsDemoMode(data.is_demo || false)

      // Add to local history list
      setHistory(prev => [data, ...prev])
    } catch (err: any) {
      console.error(err)
      setError(err.message || 'An error occurred during generative try-on processing')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDownload = async (imgUrl: string) => {
    try {
      const response = await fetch(imgUrl)
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `fitcheck_tryon_${Date.now()}.jpg`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    } catch (err) {
      console.error('Failed to download image:', err)
      // Fallback: open in new tab
      window.open(imgUrl, '_blank')
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this try-on result?')) return
    
    setDeletingId(id)
    try {
      const response = await fetch(`/api/tryon/${id}`, {
        method: 'DELETE',
      })
      if (!response.ok) {
        throw new Error('Failed to delete try-on result')
      }
      setHistory(prev => prev.filter(item => item.id !== id))
    } catch (err) {
      console.error(err)
      alert('Failed to delete the try-on result.')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="flex-1 min-h-screen bg-zinc-950 text-zinc-50 font-sans py-12 px-6 relative">
      
      {/* Background elements */}
      <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-indigo-500/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-purple-500/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-6xl mx-auto space-y-8 relative">
        
        {/* Header */}
        <div className="pb-6 border-b border-zinc-900 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="font-heading text-3xl font-black text-white flex items-center gap-2">
              <Shirt className="w-8 h-8 text-indigo-400" />
              AI Virtual Try-On
            </h1>
            <p className="text-sm text-zinc-400 mt-1">
              Visualize how any garment looks on you using Hugging Face's advanced CatVTON model.
            </p>
          </div>
        </div>


        {/* Uploads Panel Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Upload zones (Left & Right side) */}
          <div className="lg:col-span-8 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Box 1: Person Photo */}
              <ImageUpload
                folder="tryon-person"
                onUpload={({ url }) => setPersonUrl(url)}
                label="1. Model / Your Photo"
                previewUrl={personUrl}
              />
 
              {/* Box 2: Garment Image */}
              <ImageUpload
                folder="tryon-garment"
                onUpload={({ url }) => setGarmentUrl(url)}
                label="2. Garment Photo"
                previewUrl={garmentUrl}
              />
 
            </div>

            {error && (
              <div className="bg-rose-500/10 border border-rose-500/30 rounded-2xl p-4 flex items-start gap-2.5 text-xs text-rose-300">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Submit Control */}
            <button
              onClick={handleSubmit}
              disabled={(!personUrl && !isDemoMode) || (!garmentUrl && !isDemoMode) || isLoading}
              className="w-full flex h-12 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-sm shadow-lg shadow-indigo-500/15 hover:scale-[1.005] active:scale-[0.995] transition-all disabled:opacity-30 disabled:pointer-events-none"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  AI Fitting Room Processing...
                </>
              ) : (
                <>
                  Try It On
                  <Shirt className="w-4 h-4" />
                </>
              )}
            </button>
          </div>

          {/* VTON Output display (Right side) */}
          <div className="lg:col-span-4">
            <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-3xl p-6 backdrop-blur-md shadow-2xl min-h-[380px] flex flex-col justify-between relative overflow-hidden">
              
              <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-indigo-500/20 to-transparent" />
              
              <div className="flex justify-between items-center pb-4 border-b border-zinc-850 mb-4 shrink-0">
                <span className="text-xs font-bold text-zinc-100 flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4 text-indigo-400" />
                  Try-On Output
                </span>
                {isDemoMode && resultImage && (
                  <span className="bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 text-[9px] font-extrabold uppercase py-0.5 px-2 rounded-full tracking-wider">
                    Demo Output
                  </span>
                )}
              </div>

              {/* Main result Canvas */}
              <div className="flex-1 w-full aspect-[3/4] bg-zinc-950 rounded-2xl border border-zinc-850 overflow-hidden flex flex-col items-center justify-center relative">
                
                {isLoading && (
                  <div className="absolute inset-0 bg-black/80 backdrop-blur-sm z-20 flex flex-col items-center justify-center p-6 text-center space-y-4">
                    <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
                    <div>
                      <p className="text-xs font-bold text-white">Generating Outfit Fitting...</p>
                      <p className="text-[10px] text-zinc-500 mt-1">Hugging Face CatVTON is rendering colors and textures.</p>
                    </div>
                  </div>
                )}

                {resultImage ? (
                  <>
                    <img
                      src={resultImage}
                      alt="Virtual Try-On outcome"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute bottom-4 inset-x-4 flex justify-end">
                      <button
                        onClick={() => handleDownload(resultImage)}
                        className="bg-zinc-900/90 hover:bg-zinc-800 text-white rounded-xl p-2.5 border border-zinc-700 shadow-md transition-all flex items-center justify-center gap-1.5 text-xs font-semibold"
                      >
                        <Download className="w-4 h-4 text-indigo-400" />
                        Download
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col items-center text-zinc-650 p-6 text-center space-y-2.5">
                    <User className="w-10 h-10 border-2 border-dashed border-zinc-800 rounded-full p-1.5" />
                    <span className="text-xs">Upload photos and click "Try It On" to see the output.</span>
                  </div>
                )}

              </div>
            </div>
          </div>

        </div>

        {/* Try-On History Feed (Grid of past outputs) */}
        <div className="pt-8 border-t border-zinc-900">
          <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-6">
            <History className="w-4.5 h-4.5 text-indigo-400" />
            Try-On History
          </h3>

          {isHistoryLoading ? (
            <div className="flex items-center gap-2 text-xs text-zinc-500 py-10">
              <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
              <span>Fetching previous try-on collections...</span>
            </div>
          ) : history.length === 0 ? (
            <div className="text-center py-12 bg-zinc-900/10 border border-dashed border-zinc-850 rounded-3xl text-xs text-zinc-500">
              No past try-on operations found. Run your first coordinate to begin.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-4">
              {history.map((item) => (
                <div
                  key={item.id}
                  className="bg-zinc-900/40 border border-zinc-850 rounded-2xl p-3 flex flex-col justify-between hover:border-zinc-750 transition-all group relative overflow-hidden"
                >
                  <div className="aspect-[3/4] bg-zinc-950 rounded-xl overflow-hidden relative">
                    <img
                      src={item.result_image_url}
                      alt="Past try-on"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                      <button
                        onClick={() => handleDownload(item.result_image_url)}
                        className="bg-zinc-900/90 text-white rounded-lg p-2 hover:bg-zinc-800 border border-zinc-700 transition-all"
                        title="Download"
                      >
                        <Download className="w-4 h-4 text-indigo-400" />
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        disabled={deletingId === item.id}
                        className="bg-zinc-900/90 text-white rounded-lg p-2 hover:bg-rose-500/20 hover:text-rose-400 hover:border-rose-500/50 border border-zinc-700 transition-all disabled:opacity-50"
                        title="Delete"
                      >
                        {deletingId === item.id ? (
                          <Loader2 className="w-4 h-4 animate-spin text-rose-400" />
                        ) : (
                          <Trash2 className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                  <div className="flex justify-between items-center mt-2.5 text-[9px] text-zinc-550">
                    <span className="flex items-center gap-1">
                      <CheckCircle className="w-3 h-3 text-emerald-500" />
                      {item.status}
                    </span>
                    <span>{new Date(item.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  )
}
