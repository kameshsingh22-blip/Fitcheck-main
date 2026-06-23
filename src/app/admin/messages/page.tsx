'use client'

import { useState, useEffect } from 'react'
import { MessageSquare, Trash2, CheckCircle, Mail, Clock, Loader2, ShieldAlert, ChevronRight, Reply } from "lucide-react"

interface ContactMessage {
  id: string
  name: string
  email: string
  subject: string
  message: string
  is_read: boolean
  created_at: string
}

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<ContactMessage[]>([])
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchMessages()
  }, [])

  const fetchMessages = async () => {
    setIsLoading(true)
    setError(null)
    try {
      // In Next.js client component, we use Supabase to select all messages since RLS allows select for admins.
      // Or we can create a GET route. But wait! Since Supabase client is already configured, we can fetch
      // from Supabase or just call the REST endpoint. Oh, wait, we don't have a GET route for messages, but we can query Supabase directly!
      // In `c:\myproject\fitcheck\src\lib\supabase\client.ts` we have the client creation function.
      // Let's import createClient from '@/lib/supabase/client' and fetch!
      const { createClient } = await import('@/lib/supabase/client')
      const supabase = createClient()
      const { data, error } = await supabase
        .from('contact_messages')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setMessages(data || [])
    } catch (err: any) {
      console.error(err)
      setError(err.message || 'Failed to fetch messages.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleMarkAsRead = async (messageId: string) => {
    try {
      const res = await fetch(`/api/admin/messages/${messageId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_read: true }),
      })

      if (!res.ok) throw new Error('Failed to update message status')
      
      setMessages(prev => prev.map(m => {
        if (m.id === messageId) {
          return { ...m, is_read: true }
        }
        return m
      }))
      if (selectedMessage?.id === messageId) {
        setSelectedMessage(prev => prev ? { ...prev, is_read: true } : null)
      }
    } catch (err: any) {
      alert(err.message || 'Error updating status')
    }
  }

  const handleDeleteMessage = async (messageId: string) => {
    if (!window.confirm('Are you sure you want to delete this message?')) return

    try {
      const res = await fetch(`/api/admin/messages/${messageId}`, {
        method: 'DELETE',
      })

      if (!res.ok) throw new Error('Failed to delete message')

      setMessages(prev => prev.filter(m => m.id !== messageId))
      if (selectedMessage?.id === messageId) {
        setSelectedMessage(null)
      }
    } catch (err: any) {
      alert(err.message || 'Error deleting message')
    }
  }

  return (
    <div className="p-8 space-y-8 max-w-6xl w-full mx-auto flex-1 flex flex-col h-full">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b border-zinc-900 shrink-0">
        <div>
          <h1 className="font-heading text-3xl font-black text-white flex items-center gap-2">
            <MessageSquare className="w-8 h-8 text-indigo-400" />
            Support Inbox
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Read contact inquiries, toggle read flags, and respond to member feedback.
          </p>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/25 text-rose-400 text-xs rounded-2xl flex items-center gap-2 shrink-0">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3 flex-1">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-400" />
          <p className="text-zinc-500 text-xs">Loading contact messages...</p>
        </div>
      ) : messages.length === 0 ? (
        <div className="text-center py-16 bg-zinc-900/10 border border-dashed border-zinc-850 rounded-3xl flex-1 flex flex-col justify-center">
          <MessageSquare className="w-10 h-10 text-zinc-650 mx-auto mb-4" />
          <h3 className="text-sm font-bold text-zinc-300">Inbox is Empty</h3>
          <p className="text-xs text-zinc-500 mt-1">No contact form messages have been submitted yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch flex-1 min-h-[500px]">
          
          {/* List panel */}
          <div className="lg:col-span-5 bg-zinc-900/20 border border-zinc-850 rounded-3xl overflow-y-auto max-h-[600px] divide-y divide-zinc-900/80">
            {messages.map((msg) => {
              const isActive = selectedMessage?.id === msg.id
              const date = new Date(msg.created_at).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric'
              })

              return (
                <div 
                  key={msg.id}
                  onClick={() => {
                    setSelectedMessage(msg)
                    if (!msg.is_read) {
                      handleMarkAsRead(msg.id)
                    }
                  }}
                  className={`p-4 transition-all cursor-pointer flex justify-between gap-3 text-xs items-start ${
                    isActive 
                      ? 'bg-zinc-900/60' 
                      : 'hover:bg-zinc-900/10'
                  }`}
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-1.5">
                      <span className={`font-bold ${msg.is_read ? 'text-zinc-350' : 'text-white'}`}>
                        {msg.name}
                      </span>
                      {!msg.is_read && (
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                      )}
                    </div>
                    <span className="text-[11px] text-zinc-400 font-semibold block truncate">{msg.subject}</span>
                    <span className="text-[9px] text-zinc-550 flex items-center gap-1.5 pt-0.5">
                      <Clock className="w-3 h-3 text-zinc-655" />
                      {date}
                    </span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-zinc-600 shrink-0 mt-1" />
                </div>
              )
            })}
          </div>

          {/* Details panel */}
          <div className="lg:col-span-7 bg-zinc-900/30 border border-zinc-850 rounded-3xl p-6 flex flex-col justify-between">
            {selectedMessage ? (
              <div className="space-y-6 flex-1 flex flex-col justify-between">
                
                <div className="space-y-5">
                  {/* Subject and timestamp */}
                  <div className="pb-4 border-b border-zinc-900 flex justify-between items-start gap-4">
                    <div>
                      <h3 className="text-base font-bold text-white leading-snug">{selectedMessage.subject}</h3>
                      <span className="text-[10px] text-zinc-500 block mt-1">
                        Received {new Date(selectedMessage.created_at).toLocaleString()}
                      </span>
                    </div>
                    <span className={`text-[8px] font-black tracking-widest px-2.5 py-0.5 rounded-md uppercase shrink-0 ${
                      selectedMessage.is_read 
                        ? 'bg-zinc-800 text-zinc-500' 
                        : 'bg-indigo-500/15 text-indigo-400'
                    }`}>
                      {selectedMessage.is_read ? 'Read' : 'Unread'}
                    </span>
                  </div>

                  {/* Sender card */}
                  <div className="bg-zinc-950/60 border border-zinc-900 p-4 rounded-2xl flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-zinc-900 flex items-center justify-center border border-zinc-800 text-zinc-400">
                      <Mail className="w-4 h-4" />
                    </div>
                    <div className="text-xs">
                      <span className="block font-bold text-zinc-200">{selectedMessage.name}</span>
                      <span className="block text-zinc-500">{selectedMessage.email}</span>
                    </div>
                  </div>

                  {/* Message body */}
                  <div className="bg-zinc-950/20 border border-zinc-900/60 p-5 rounded-2xl">
                    <p className="text-xs text-zinc-300 leading-relaxed whitespace-pre-wrap">
                      {selectedMessage.message}
                    </p>
                  </div>
                </div>

                {/* Reply/Actions footer */}
                <div className="pt-6 border-t border-zinc-900 flex items-center gap-3">
                  <a
                    href={`mailto:${selectedMessage.email}?subject=Re: ${selectedMessage.subject}`}
                    className="flex-1 flex h-11 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition-all shadow-lg shadow-indigo-500/5"
                  >
                    <Reply className="w-4 h-4" />
                    Reply via Email
                  </a>

                  <button
                    onClick={() => handleDeleteMessage(selectedMessage.id)}
                    className="h-11 px-4 bg-rose-500/10 hover:bg-rose-500 border border-rose-500/20 hover:border-rose-500 text-rose-400 hover:text-white transition-all rounded-xl flex items-center justify-center"
                    title="Delete Message"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-center py-20 text-xs text-zinc-500 italic h-full">
                <MessageSquare className="w-8 h-8 text-zinc-700 mb-3" />
                Select an inquiry from the inbox list to read the full body message and respond.
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  )
}
