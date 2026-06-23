import { create } from 'zustand'
import { WardrobeItem, Outfit, Profile } from '../types'

export interface OnboardingData {
  bodyShape: string
  skinTone: string
  gender: string
  age: string
  preferredColors: string[]
  dislikedColors: string[]
  budgetMin: number
  budgetMax: number
  preferredBrands: string[]
  styleGoals: string
}

const initialOnboardingData: OnboardingData = {
  bodyShape: '',
  skinTone: '',
  gender: '',
  age: '',
  preferredColors: [],
  dislikedColors: [],
  budgetMin: 50,
  budgetMax: 500,
  preferredBrands: [],
  styleGoals: '',
}

interface FitCheckState {
  profile: Profile | null
  wardrobeItems: WardrobeItem[]
  outfits: Outfit[]
  isLoading: boolean
  error: string | null
  onboardingData: OnboardingData
  
  setProfile: (profile: Profile | null) => void
  setWardrobeItems: (items: WardrobeItem[]) => void
  addWardrobeItem: (item: WardrobeItem) => void
  removeWardrobeItem: (id: string) => void
  setOutfits: (outfits: Outfit[]) => void
  addOutfit: (outfit: Outfit) => void
  setLoading: (isLoading: boolean) => void
  setError: (error: string | null) => void
  
  // Onboarding Wizard Actions
  setOnboardingData: (data: Partial<OnboardingData>) => void
  resetOnboarding: () => void
}

export const useFitCheckStore = create<FitCheckState>((set) => ({
  profile: null,
  wardrobeItems: [],
  outfits: [],
  isLoading: false,
  error: null,
  onboardingData: initialOnboardingData,
  
  setProfile: (profile) => set({ profile }),
  setWardrobeItems: (wardrobeItems) => set({ wardrobeItems }),
  addWardrobeItem: (item) =>
    set((state) => ({ wardrobeItems: [...state.wardrobeItems, item] })),
  removeWardrobeItem: (id) =>
    set((state) => ({
      wardrobeItems: state.wardrobeItems.filter((item) => item.id !== id),
    })),
  setOutfits: (outfits) => set({ outfits }),
  addOutfit: (outfit) => set((state) => ({ outfits: [...state.outfits, outfit] })),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  
  // Onboarding Wizard Actions implementation
  setOnboardingData: (data) =>
    set((state) => ({
      onboardingData: { ...state.onboardingData, ...data },
    })),
  resetOnboarding: () => set({ onboardingData: initialOnboardingData }),
}))
