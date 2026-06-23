import { create } from 'zustand'

export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

interface ChatState {
  messages: Message[]
  isLoading: boolean
  error: string | null
  
  sendMessage: (content: string) => Promise<void>
  clearChat: () => void
}

export const useChatStore = create<ChatState>((set, get) => ({
  messages: [],
  isLoading: false,
  error: null,

  sendMessage: async (content: string) => {
    const userMessageId = Math.random().toString(36).substring(7)
    const newUserMessage: Message = {
      id: userMessageId,
      role: 'user',
      content,
      timestamp: new Date(),
    }

    // Append user message and set loading
    set((state) => ({
      messages: [...state.messages, newUserMessage],
      isLoading: true,
      error: null,
    }))

    try {
      // Send message history including the newly added message
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: get().messages.map(msg => ({
            role: msg.role,
            content: msg.content
          }))
        }),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || `Request failed with status ${response.status}`)
      }

      if (!response.body) {
        throw new Error('No response body returned from chat stream API')
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      const assistantMessageId = Math.random().toString(36).substring(7)

      // Initialize the assistant message with empty content and stop loading spinner
      set((state) => ({
        messages: [
          ...state.messages,
          {
            id: assistantMessageId,
            role: 'assistant',
            content: '',
            timestamp: new Date(),
          },
        ],
        isLoading: false,
      }))

      let buffer = ''
      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n\n')
        
        // Save the last incomplete chunk back into buffer
        buffer = lines.pop() || ''

        for (const line of lines) {
          const trimmed = line.trim()
          if (trimmed.startsWith('data: ')) {
            try {
              const rawJson = trimmed.substring(6)
              const parsedChunk = JSON.parse(rawJson)

              // Update the assistant message in real-time
              set((state) => ({
                messages: state.messages.map((msg) =>
                  msg.id === assistantMessageId
                    ? { ...msg, content: msg.content + parsedChunk }
                    : msg
                ),
              }))
            } catch (err) {
              console.error('Failed parsing SSE chunk:', err)
            }
          }
        }
      }
    } catch (err: any) {
      console.error('Error during send message flow:', err)
      set({
        error: err.message || 'Failed to communicate with stylist',
        isLoading: false,
      })
    }
  },

  clearChat: () => set({ messages: [], error: null, isLoading: false }),
}))
