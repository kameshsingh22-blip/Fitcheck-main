import { useState, useRef, useEffect, useCallback } from 'react'

export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

export function useChat() {
  const [messages, setMessages] = useState<Message[]>([])
  const [isStreaming, setIsStreaming] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Use a ref to always have access to the latest messages state without stale closures
  const messagesRef = useRef<Message[]>([])
  useEffect(() => {
    messagesRef.current = messages
  }, [messages])

  const sendMessage = useCallback(async (content: string) => {
    const trimmed = content.trim()
    if (!trimmed) return

    const userMessageId = Math.random().toString(36).substring(7)
    const newUserMessage: Message = {
      id: userMessageId,
      role: 'user',
      content: trimmed,
      timestamp: new Date(),
    }

    // Append user message
    setMessages((prev) => [...prev, newUserMessage])
    setIsStreaming(true)
    setError(null)

    try {
      // Build request body with history including the new user message
      const history = [...messagesRef.current, newUserMessage].map((msg) => ({
        role: msg.role,
        content: msg.content,
      }))

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ messages: history }),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || `Request failed with status ${response.status}`)
      }

      if (!response.body) {
        throw new Error('No response body returned from stream API')
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      const assistantMessageId = Math.random().toString(36).substring(7)

      // Insert an empty assistant message
      setMessages((prev) => [
        ...prev,
        {
          id: assistantMessageId,
          role: 'assistant',
          content: '',
          timestamp: new Date(),
        },
      ])

      let buffer = ''
      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n\n')
        
        // Retain the last unfinished line in the buffer
        buffer = lines.pop() || ''

        for (const line of lines) {
          const trimmedLine = line.trim()
          if (trimmedLine.startsWith('data: ')) {
            try {
              const rawJson = trimmedLine.substring(6)
              const parsedChunk = JSON.parse(rawJson)

              // Append chunk to the assistant's message content
              setMessages((prev) =>
                prev.map((msg) =>
                  msg.id === assistantMessageId
                    ? { ...msg, content: msg.content + parsedChunk }
                    : msg
                )
              )
            } catch (err) {
              console.error('Failed parsing SSE chunk:', err)
            }
          }
        }
      }
    } catch (err: any) {
      console.error('Error during send message flow:', err)
      setError(err.message || 'Failed to communicate with stylist')
    } finally {
      setIsStreaming(false)
    }
  }, [])

  const clearChat = useCallback(() => {
    setMessages([])
    setError(null)
    setIsStreaming(false)
  }, [])

  return {
    messages,
    isStreaming,
    isLoading: isStreaming, // for backward compatibility with components expecting isLoading
    error,
    sendMessage,
    clearChat,
  }
}
