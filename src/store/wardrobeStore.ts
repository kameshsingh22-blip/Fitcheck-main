import { create } from 'zustand'

export interface WardrobeItem {
  id: string
  name: string
  category: 'top' | 'bottom' | 'shoes' | 'accessory' | 'outerwear'
  color: string
  brand: string
  size: string
  purchase_price: number | null
  image_url: string
  tags: string[]
  notes: string | null
  times_worn: number
  last_worn: string | null
  created_at: string
}

interface WardrobeState {
  items: WardrobeItem[]
  isLoading: boolean
  error: string | null
  
  categoryFilter: string
  colorFilter: string
  sortFilter: string
  
  isAddOpen: boolean
  isDetailOpen: boolean
  selectedItem: WardrobeItem | null

  setAddOpen: (isOpen: boolean) => void
  setDetailOpen: (isOpen: boolean) => void
  setSelectedItem: (item: WardrobeItem | null) => void

  setCategoryFilter: (category: string) => void
  setColorFilter: (color: string) => void
  setSortFilter: (sort: string) => void

  fetchItems: () => Promise<void>
  addItem: (itemData: {
    name: string
    category: string
    color?: string
    brand?: string
    size?: string
    purchase_price?: number
    notes?: string
    tags?: string[]
    image_url?: string
  }) => Promise<void>
  updateItem: (id: string, updates: Partial<WardrobeItem>) => Promise<void>
  deleteItem: (id: string) => Promise<void>
  markWornToday: (id: string) => Promise<void>
}

export const useWardrobeStore = create<WardrobeState>((set, get) => ({
  items: [],
  isLoading: false,
  error: null,
  
  categoryFilter: 'all',
  colorFilter: 'all',
  sortFilter: 'newest',
  
  isAddOpen: false,
  isDetailOpen: false,
  selectedItem: null,

  setAddOpen: (isAddOpen) => set({ isAddOpen }),
  setDetailOpen: (isDetailOpen) => set({ isDetailOpen }),
  setSelectedItem: (selectedItem) => set({ selectedItem }),

  setCategoryFilter: (categoryFilter) => {
    set({ categoryFilter })
    get().fetchItems()
  },
  setColorFilter: (colorFilter) => {
    set({ colorFilter })
    get().fetchItems()
  },
  setSortFilter: (sortFilter) => {
    set({ sortFilter })
    get().fetchItems()
  },

  fetchItems: async () => {
    set({ isLoading: true, error: null })
    const { categoryFilter, colorFilter, sortFilter } = get()
    
    try {
      const url = new URL('/api/wardrobe', window.location.origin)
      url.searchParams.set('category', categoryFilter)
      url.searchParams.set('color', colorFilter)
      url.searchParams.set('sort', sortFilter)

      const res = await fetch(url.toString())
      if (!res.ok) throw new Error('Failed to fetch wardrobe items')
      const data = await res.json()
      set({ items: data.items || [], isLoading: false })
    } catch (err: any) {
      set({ error: err.message, isLoading: false })
    }
  },

  addItem: async (itemData) => {
    set({ isLoading: true, error: null })
    try {
      const res = await fetch('/api/wardrobe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(itemData),
      })

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}))
        throw new Error(errorData.error || 'Failed to save wardrobe item')
      }

      const data = await res.json()
      
      set((state) => ({
        items: [data.item, ...state.items],
        isLoading: false,
        isAddOpen: false,
      }))
    } catch (err: any) {
      set({ error: err.message, isLoading: false })
    }
  },

  updateItem: async (id: string, updates: Partial<WardrobeItem>) => {
    const previousItems = get().items
    set((state) => ({
      items: state.items.map((item) => (item.id === id ? { ...item, ...updates } : item)),
      selectedItem: state.selectedItem?.id === id ? { ...state.selectedItem, ...updates } : state.selectedItem,
    }))

    try {
      const res = await fetch(`/api/wardrobe/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      })

      if (!res.ok) throw new Error('Failed to update wardrobe item')
      const data = await res.json()
      
      set((state) => ({
        items: state.items.map((item) => (item.id === id ? data.item : item)),
        selectedItem: state.selectedItem?.id === id ? data.item : state.selectedItem,
      }))
    } catch (err: any) {
      set({ items: previousItems, error: err.message })
    }
  },

  deleteItem: async (id: string) => {
    const previousItems = get().items
    set((state) => ({
      items: state.items.filter((item) => item.id !== id),
      isDetailOpen: false,
      selectedItem: null,
    }))

    try {
      const res = await fetch(`/api/wardrobe/${id}`, {
        method: 'DELETE',
      })

      if (!res.ok) throw new Error('Failed to delete wardrobe item')
    } catch (err: any) {
      set({ items: previousItems, error: err.message })
    }
  },

  markWornToday: async (id: string) => {
    const item = get().items.find((i) => i.id === id)
    if (!item) return

    const todayStr = new Date().toISOString().split('T')[0]
    const updatedTimesWorn = item.times_worn + 1

    await get().updateItem(id, {
      times_worn: updatedTimesWorn,
      last_worn: todayStr,
    })
  },
}))
