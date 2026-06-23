'use client'

import React, { useState, useRef, useCallback } from 'react'
import { UploadCloud, X, Loader2 } from "lucide-react"

interface ImageUploadProps {
  folder: string
  onUpload: (result: { url: string; public_id: string }) => void
  label?: string
  previewUrl?: string | null
}

export default function ImageUpload({
  folder,
  onUpload,
  label = 'Upload Image',
  previewUrl = null,
}: ImageUploadProps) {
  const [isDragActive, setIsDragActive] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [currentPreview, setCurrentPreview] = useState<string | null>(previewUrl)

  const fileInputRef = useRef<HTMLInputElement>(null)

  const uploadFile = useCallback(
    async (file: File) => {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setError('Only image files are allowed.')
        return
      }

      // Validate file size: 10MB limit
      const MAX_SIZE = 10 * 1024 * 1024
      if (file.size > MAX_SIZE) {
        setError('Image file size must be under 10MB.')
        return
      }

      setIsUploading(true)
      setProgress(0)
      setError(null)

      const formData = new FormData()
      formData.append('file', file)
      formData.append('folder', folder)

      try {
        const xhr = new XMLHttpRequest()
        xhr.open('POST', '/api/upload', true)

        // Track upload progress
        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable) {
            const percentComplete = Math.round((event.loaded / event.total) * 100)
            setProgress(percentComplete)
          }
        }

        xhr.onload = () => {
          setIsUploading(false)
          if (xhr.status >= 200 && xhr.status < 300) {
            try {
              const data = JSON.parse(xhr.responseText)
              setCurrentPreview(data.url)
              onUpload({ url: data.url, public_id: data.public_id })
            } catch (err) {
              setError('Failed to parse upload response.')
            }
          } else {
            try {
              const data = JSON.parse(xhr.responseText)
              setError(data.error || 'Failed to upload image.')
            } catch {
              setError('Upload failed.')
            }
          }
        }

        xhr.onerror = () => {
          setIsUploading(false)
          setError('Network error occurred during upload.')
        }

        xhr.send(formData)
      } catch (err: any) {
        setIsUploading(false)
        setError(err.message || 'An unexpected error occurred.')
      }
    },
    [folder, onUpload]
  )

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragActive(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragActive(false)
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragActive(false)
      const file = e.dataTransfer.files?.[0]
      if (file) {
        uploadFile(file)
      }
    },
    [uploadFile]
  )

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (file) {
        uploadFile(file)
      }
    },
    [uploadFile]
  )

  const handleRemove = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation()
      setCurrentPreview(null)
      onUpload({ url: '', public_id: '' })
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    },
    [onUpload]
  )

  return (
    <div className="space-y-2 w-full font-sans">
      {label && <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">{label}</span>}

      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !isUploading && fileInputRef.current?.click()}
        className={`aspect-[3/4] rounded-3xl border-2 border-dashed flex flex-col items-center justify-center p-6 text-center cursor-pointer transition-all relative overflow-hidden group ${
          currentPreview
            ? 'border-zinc-800 bg-zinc-900/10'
            : isDragActive
              ? 'border-indigo-500 bg-indigo-500/5'
              : 'border-zinc-850 hover:border-zinc-700 bg-zinc-900/20'
        } ${isUploading ? 'pointer-events-none' : ''}`}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
          accept="image/jpeg,image/png,image/webp"
          disabled={isUploading}
        />

        {currentPreview ? (
          <>
            <img
              src={currentPreview}
              alt="Uploaded Preview"
              className="absolute inset-0 w-full h-full object-cover rounded-[22px] transition-transform duration-300 group-hover:scale-101"
            />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <span className="bg-zinc-900/80 border border-zinc-800 text-white rounded-xl py-2 px-4 text-xs font-semibold flex items-center gap-1.5 shadow-md">
                <UploadCloud className="w-4 h-4 text-indigo-400" />
                Change Image
              </span>
            </div>
            <button
              onClick={handleRemove}
              className="absolute bottom-4 right-4 bg-rose-500/90 hover:bg-rose-500 text-white p-2.5 rounded-xl border border-rose-500/20 shadow-md transition-colors z-10"
            >
              <X className="w-4 h-4" />
            </button>
          </>
        ) : isUploading ? (
          <div className="flex flex-col items-center gap-4 w-full px-6">
            <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
            <div className="w-full space-y-1.5">
              <div className="flex justify-between text-[10px] text-zinc-400 font-bold">
                <span>Uploading...</span>
                <span>{progress}%</span>
              </div>
              <div className="w-full bg-zinc-950 rounded-full h-1.5 border border-zinc-850 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-indigo-500 to-purple-500 h-1.5 rounded-full transition-all duration-150"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-zinc-950 border border-zinc-850 flex items-center justify-center text-zinc-550 group-hover:scale-110 transition-transform duration-200">
              <UploadCloud className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-zinc-300">Drag & drop or click</p>
              <p className="text-[10px] text-zinc-500 mt-1">Supports JPEG, PNG, WEBP (Max 10MB)</p>
            </div>
          </div>
        )}
      </div>

      {error && (
        <span className="text-[10px] text-rose-400 font-bold block mt-1">
          {error}
        </span>
      )}
    </div>
  )
}
