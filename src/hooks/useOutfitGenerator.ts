import { useState, useCallback } from 'react'

export interface OutfitItem {
  type: 'top' | 'bottom' | 'shoes' | 'accessory'
  name: string
  brand: string
  price: number
  color: string
  description: string
}

export interface Outfit {
  id: string
  user_id: string
  name: string
  occasion: string
  category: string
  budget_used: number
  items: OutfitItem[]
  style_notes: string
  is_public: boolean
  created_at: string
}

export function useOutfitGenerator() {
  const [outfits, setOutfits] = useState<Outfit[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const generate = useCallback(async (occasion: string, category: string, budget: number) => {
    setIsLoading(true)
    setError(null)
    setOutfits([])

    try {
      const response = await fetch('/api/outfits/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ occasion, category, budget }),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || 'Failed to generate outfits')
      }

      const data = await response.json()
      const generated = data.outfits || []
      setOutfits(generated)
      return generated
    } catch (err: any) {
      console.error('Error in useOutfitGenerator.generate:', err)
      const errMsg = err.message || 'An error occurred during outfit generation'
      setError(errMsg)
      throw err
    } finally {
      setIsLoading(false)
    }
  }, [])

  return {
    outfits,
    setOutfits,
    isLoading,
    error,
    generate,
  }
}
