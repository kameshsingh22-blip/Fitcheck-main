'use client'

import { useEffect, useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useWardrobeStore, WardrobeItem } from '@/store/wardrobeStore'
import { useAuth } from '@/components/layout/SessionProvider'
import ImageUpload from '@/components/ui/ImageUpload'
import { Shirt, Plus, Trash2, UploadCloud, Check, X, Sliders, Info, Layers, Tag, DollarSign, Bookmark, Calendar, Activity, ChevronRight, TrendingUp, Search, Filter, Loader2, CheckCircle2 } from "lucide-react"

const CURATED_COLORS = [
  { name: 'Black', hex: '#000000' },
  { name: 'White', hex: '#FFFFFF' },
  { name: 'Navy', hex: '#0B2240' },
  { name: 'Grey', hex: '#808080' },
  { name: 'Olive', hex: '#3B3C36' },
  { name: 'Beige', hex: '#F5F5DC' },
  { name: 'Burgundy', hex: '#800020' },
  { name: 'Camel', hex: '#C19A6B' },
  { name: 'Rust', hex: '#B7410E' },
  { name: 'Sage', hex: '#9C9F84' }
]

const CATEGORIES = [
  { id: 'all', label: 'All Items' },
  { id: 'top', label: 'Tops' },
  { id: 'bottom', label: 'Bottoms' },
  { id: 'shoes', label: 'Shoes' },
  { id: 'accessory', label: 'Accessories' },
  { id: 'outerwear', label: 'Outerwear' }
]

export default function WardrobePage() {
  const { user } = useAuth()
  const { 
    items, 
    isLoading, 
    error,
    categoryFilter,
    colorFilter,
    sortFilter,
    isAddOpen,
    isDetailOpen,
    selectedItem,
    setAddOpen,
    setDetailOpen,
    setSelectedItem,
    setCategoryFilter,
    setColorFilter,
    setSortFilter,
    fetchItems,
    addItem,
    updateItem,
    deleteItem,
    markWornToday
  } = useWardrobeStore()

  // Form states for creating new item
  const [newName, setNewName] = useState('')
  const [newCategory, setNewCategory] = useState('top')
  const [newColor, setNewColor] = useState('Black')
  const [newBrand, setNewBrand] = useState('')
  const [newSize, setNewSize] = useState('')
  const [newPrice, setNewPrice] = useState('')
  const [newNotes, setNewNotes] = useState('')
  const [newTagInput, setNewTagInput] = useState('')
  const [newTags, setNewTags] = useState<string[]>([])
  
  // Form image upload states
  const [imageUrl, setImageUrl] = useState('')

  // Fetch items on mount
  useEffect(() => {
    if (user) {
      fetchItems()
    }
  }, [user])

  // Calculate statistics
  const totalItems = items.length
  const estimatedValue = items.reduce((sum, item) => sum + (item.purchase_price || 0), 0)
  
  const categoryCounts = items.reduce((acc, item) => {
    acc[item.category] = (acc[item.category] || 0) + 1
    return acc;
  }, {} as Record<string, number>)

  const handleAddTag = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = newTagInput.trim()
    if (trimmed && !newTags.includes(trimmed)) {
      setNewTags([...newTags, trimmed])
      setNewTagInput('')
    }
  }

  const handleRemoveTag = (tag: string) => {
    setNewTags(newTags.filter(t => t !== tag))
  }

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newName) return

    await addItem({
      name: newName,
      category: newCategory as any,
      color: newColor,
      brand: newBrand,
      size: newSize,
      purchase_price: newPrice ? Number(newPrice) : undefined,
      notes: newNotes,
      tags: newTags,
      image_url: imageUrl,
    })

    // Reset Form
    setNewName('')
    setNewCategory('top')
    setNewColor('Black')
    setNewBrand('')
    setNewSize('')
    setNewPrice('')
    setNewNotes('')
    setNewTags([])
    setImageUrl('')
  }

  // Animation variants
  const drawerVariants = {
    closed: { x: '100%', transition: { type: 'tween' as const, duration: 0.3 } },
    open: { x: 0, transition: { type: 'tween' as const, duration: 0.3 } }
  }

  const backdropVariants = {
    closed: { opacity: 0 },
    open: { opacity: 1 }
  }

  return (
    <div className="flex-1 min-h-screen bg-zinc-950 text-zinc-50 font-sans py-12 px-6 relative overflow-x-hidden">
      
      {/* Decorative Glow */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-500/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-6xl mx-auto space-y-8 relative">
        
        {/* Header Title */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b border-zinc-900">
          <div>
            <h1 className="font-heading text-3xl font-black text-white flex items-center gap-2">
              <Shirt className="w-8 h-8 text-indigo-400" />
              Smart Digital Wardrobe
            </h1>
            <p className="text-sm text-zinc-400 mt-1">
              Digitize, tag, and organize your clothing collections for AI coordinate suggestions.
            </p>
          </div>

          <button
            onClick={() => setAddOpen(true)}
            className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold py-2.5 px-5 rounded-xl transition-all shadow-lg shadow-indigo-500/10 shrink-0"
          >
            <Plus className="w-4 h-4" />
            Add Garment
          </button>
        </div>

        {/* 1. Statistics Summary Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-zinc-900/40 border border-zinc-850 rounded-2xl p-4 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-[9px] font-extrabold text-zinc-500 uppercase tracking-wide">Total Clothes</span>
              <span className="text-xl font-bold text-zinc-150 block mt-0.5">{totalItems} items</span>
            </div>
          </div>

          <div className="bg-zinc-900/40 border border-zinc-850 rounded-2xl p-4 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
              <DollarSign className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-[9px] font-extrabold text-zinc-500 uppercase tracking-wide"> Closet Net Worth</span>
              <span className="text-xl font-bold text-zinc-150 block mt-0.5">₹{estimatedValue} INR</span>
            </div>
          </div>

          <div className="bg-zinc-900/40 border border-zinc-850 rounded-2xl p-4 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-[9px] font-extrabold text-zinc-500 uppercase tracking-wide">Tops & Bottoms</span>
              <span className="text-xl font-bold text-zinc-150 block mt-0.5">
                {(categoryCounts['top'] || 0)}T / {(categoryCounts['bottom'] || 0)}B
              </span>
            </div>
          </div>

          <div className="bg-zinc-900/40 border border-zinc-850 rounded-2xl p-4 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-fuchsia-500/10 border border-fuchsia-500/20 flex items-center justify-center text-fuchsia-400">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-[9px] font-extrabold text-zinc-500 uppercase tracking-wide">Outerwear & Shoes</span>
              <span className="text-xl font-bold text-zinc-150 block mt-0.5">
                {(categoryCounts['outerwear'] || 0)}O / {(categoryCounts['shoes'] || 0)}S
              </span>
            </div>
          </div>
        </div>

        {/* 2. Filters & Options Bar */}
        <div className="flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center bg-zinc-900/20 border border-zinc-850 rounded-2xl p-3">
          {/* Category Filter Tabs */}
          <div className="flex overflow-x-auto gap-1 p-0.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setCategoryFilter(cat.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                  categoryFilter === cat.id
                    ? 'bg-zinc-850 text-white'
                    : 'text-zinc-455 hover:text-zinc-200'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {/* Color Filter */}
            <div className="flex items-center gap-1.5 bg-zinc-950 border border-zinc-850 rounded-xl px-3 py-1.5 text-xs text-zinc-400">
              <Filter className="w-3.5 h-3.5 text-zinc-500" />
              <select
                value={colorFilter}
                onChange={(e) => setColorFilter(e.target.value)}
                className="bg-transparent border-0 outline-none text-zinc-300 pr-4 focus:ring-0 text-[11px]"
              >
                <option value="all" className="bg-zinc-950">All Colors</option>
                {CURATED_COLORS.map(c => (
                  <option key={c.name} value={c.name} className="bg-zinc-950">{c.name}</option>
                ))}
              </select>
            </div>

            {/* Sort Filter */}
            <div className="flex items-center gap-1.5 bg-zinc-950 border border-zinc-850 rounded-xl px-3 py-1.5 text-xs text-zinc-400">
              <Sliders className="w-3.5 h-3.5 text-zinc-500" />
              <select
                value={sortFilter}
                onChange={(e) => setSortFilter(e.target.value)}
                className="bg-transparent border-0 outline-none text-zinc-300 pr-4 focus:ring-0 text-[11px]"
              >
                <option value="newest" className="bg-zinc-950">Newest First</option>
                <option value="oldest" className="bg-zinc-950">Oldest First</option>
                <option value="most-worn" className="bg-zinc-950">Most Worn</option>
              </select>
            </div>
          </div>
        </div>

        {/* 3. Main Closet Grid Layout */}
        <div>
          {isLoading && items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-sm text-zinc-500 gap-3">
              <Loader2 className="w-6 h-6 animate-spin text-indigo-400" />
              <span>Fetching closet garments...</span>
            </div>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 bg-zinc-900/10 border border-dashed border-zinc-850 rounded-3xl text-center px-6">
              <Shirt className="w-12 h-12 text-zinc-650 mb-4" />
              <h3 className="font-heading text-lg font-bold text-zinc-300">Closet is Empty</h3>
              <p className="text-xs text-zinc-500 max-w-sm mt-1 mb-6">
                You haven't digitized any wardrobe items yet. Upload your tops, bottoms, shoes, and accessories!
              </p>
              <button
                onClick={() => setAddOpen(true)}
                className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold py-2.5 px-5 rounded-xl transition-all shadow-lg"
              >
                <Plus className="w-4 h-4" />
                Upload First Item
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
              {items.map((item) => (
                <div
                  key={item.id}
                  onClick={() => {
                    setSelectedItem(item)
                    setDetailOpen(true)
                  }}
                  className="bg-zinc-900/40 border border-zinc-850 rounded-2xl p-3 flex flex-col justify-between hover:border-zinc-700 transition-all cursor-pointer group relative overflow-hidden shadow-sm"
                >
                  <div className="aspect-[3/4] bg-zinc-950 rounded-xl overflow-hidden relative border border-zinc-900">
                    <img
                      src={item.image_url}
                      alt={item.name}
                      className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
                    />
                    <div className="absolute top-2.5 left-2.5 bg-black/60 backdrop-blur-sm px-2 py-0.5 rounded-md text-[9px] font-bold tracking-wider text-indigo-300 border border-white/5 uppercase">
                      {item.category}
                    </div>
                  </div>

                  <div className="mt-3 min-w-0 space-y-1">
                    <div className="flex justify-between items-start gap-2">
                      <h4 className="text-xs font-bold text-zinc-200 truncate group-hover:text-indigo-400 transition-colors">
                        {item.name}
                      </h4>
                      {item.purchase_price && (
                        <span className="text-[10px] text-indigo-400 font-semibold shrink-0">
                          ₹{item.purchase_price}
                        </span>
                      )}
                    </div>
                    <div className="flex justify-between items-center text-[10px] text-zinc-550">
                      <span className="truncate">{item.brand || 'No Brand'}</span>
                      <span className="shrink-0">{item.times_worn} worn</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* DRAWERS: Slide-out panel overlays */}
      <AnimatePresence>
        
        {/* Drawers Backdrop */}
        {(isAddOpen || isDetailOpen) && (
          <motion.div
            variants={backdropVariants}
            initial="closed"
            animate="open"
            exit="closed"
            onClick={() => {
              setAddOpen(false)
              setDetailOpen(false)
              setSelectedItem(null)
            }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 cursor-pointer"
          />
        )}

        {/* DRAWER 1: ADD ITEM DRAWER */}
        {isAddOpen && (
          <motion.aside
            variants={drawerVariants}
            initial="closed"
            animate="open"
            exit="closed"
            className="fixed top-0 right-0 h-full w-full max-w-md bg-zinc-950 border-l border-zinc-900 shadow-2xl z-50 overflow-y-auto p-6 flex flex-col justify-between"
          >
            <div>
              {/* Header */}
              <div className="flex justify-between items-center pb-4 border-b border-zinc-900 mb-6">
                <h3 className="font-heading text-lg font-black text-white flex items-center gap-1.5">
                  <Shirt className="w-5 h-5 text-indigo-400" />
                  Add Closet Garment
                </h3>
                <button
                  onClick={() => setAddOpen(false)}
                  className="p-1 rounded-lg border border-zinc-850 hover:border-zinc-700 text-zinc-500 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Form fields */}
              <form onSubmit={handleAddSubmit} className="space-y-4">
                
                {/* Photo Drag & Drop Upload field */}
                <ImageUpload
                  folder="wardrobe"
                  onUpload={({ url }) => setImageUrl(url)}
                  label="Garment Image"
                  previewUrl={imageUrl}
                />

                {/* Name */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-400">Garment Name</label>
                  <input
                    type="text"
                    placeholder="Classic White Linen Tee"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="w-full bg-zinc-900/60 border border-zinc-850 rounded-xl px-4 py-2.5 text-xs text-white placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                {/* Category & Color */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-400">Category</label>
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      className="w-full bg-zinc-900/60 border border-zinc-850 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    >
                      <option value="top">Top</option>
                      <option value="bottom">Bottom</option>
                      <option value="shoes">Shoes</option>
                      <option value="accessory">Accessory</option>
                      <option value="outerwear">Outerwear</option>
                    </select>
                  </div>
                  
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-400">Color</label>
                    <select
                      value={newColor}
                      onChange={(e) => setNewColor(e.target.value)}
                      className="w-full bg-zinc-900/60 border border-zinc-850 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    >
                      {CURATED_COLORS.map(c => (
                        <option key={c.name} value={c.name}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Brand & Size */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-400">Brand</label>
                    <input
                      type="text"
                      placeholder="e.g. Levi's"
                      value={newBrand}
                      onChange={(e) => setNewBrand(e.target.value)}
                      className="w-full bg-zinc-900/60 border border-zinc-850 rounded-xl px-4 py-2.5 text-xs text-white placeholder-zinc-650 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-400">Size</label>
                    <input
                      type="text"
                      placeholder="e.g. M, 32"
                      value={newSize}
                      onChange={(e) => setNewSize(e.target.value)}
                      className="w-full bg-zinc-900/60 border border-zinc-850 rounded-xl px-4 py-2.5 text-xs text-white placeholder-zinc-655 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                {/* Purchase Price */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-400">Purchase Price (₹)</label>
                  <input
                    type="number"
                    placeholder="e.g. 45"
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    className="w-full bg-zinc-900/60 border border-zinc-850 rounded-xl px-4 py-2.5 text-xs text-white placeholder-zinc-650 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                {/* Tags manager */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-400">Style Tags</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="cotton, summer, casual..."
                      value={newTagInput}
                      onChange={(e) => setNewTagInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleAddTag(e)}
                      className="flex-1 bg-zinc-900/60 border border-zinc-855 rounded-xl px-4 py-2 text-xs text-white placeholder-zinc-650 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleAddTag}
                      className="bg-zinc-850 hover:bg-zinc-750 text-white rounded-xl px-3 text-xs font-bold"
                    >
                      Add
                    </button>
                  </div>
                  {newTags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {newTags.map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex items-center gap-1 bg-zinc-900 border border-zinc-800 text-zinc-300 rounded-lg px-2 py-0.5 text-[10px]"
                        >
                          {tag}
                          <button
                            type="button"
                            onClick={() => handleRemoveTag(tag)}
                            className="text-zinc-550 hover:text-zinc-300"
                          >
                            <X className="w-2.5 h-2.5" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Notes */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-400">Styling Notes</label>
                  <textarea
                    placeholder="Describe how it fits, pairing ideas, or fabric care..."
                    value={newNotes}
                    onChange={(e) => setNewNotes(e.target.value)}
                    rows={2}
                    className="w-full bg-zinc-900/60 border border-zinc-850 rounded-xl p-3 text-xs text-white placeholder-zinc-650 focus:outline-none focus:ring-1 focus:ring-indigo-500 resize-none"
                  />
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={isLoading || !newName}
                  className="w-full flex h-11 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs transition-all shadow-lg disabled:opacity-40"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Saving Garment...
                    </>
                  ) : (
                    <>
                      Save to Closet
                      <Check className="w-4 h-4" />
                    </>
                  )}
                </button>

              </form>
            </div>
          </motion.aside>
        )}

        {/* DRAWER 2: ITEM DETAILS DRAWER */}
        {isDetailOpen && selectedItem && (
          <motion.aside
            variants={drawerVariants}
            initial="closed"
            animate="open"
            exit="closed"
            className="fixed top-0 right-0 h-full w-full max-w-md bg-zinc-950 border-l border-zinc-900 shadow-2xl z-50 overflow-y-auto p-6 flex flex-col justify-between"
          >
            <div>
              {/* Header */}
              <div className="flex justify-between items-center pb-4 border-b border-zinc-900 mb-6">
                <h3 className="font-heading text-lg font-black text-white truncate max-w-[280px]">
                  {selectedItem.name}
                </h3>
                <button
                  onClick={() => {
                    setDetailOpen(false)
                    setSelectedItem(null)
                  }}
                  className="p-1 rounded-lg border border-zinc-850 hover:border-zinc-700 text-zinc-500 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Main Image Banner */}
              <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-zinc-850 relative mb-6">
                <img
                  src={selectedItem.image_url}
                  alt={selectedItem.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-sm px-2.5 py-0.5 rounded-lg text-[10px] font-bold tracking-wider text-indigo-300 border border-white/5 uppercase">
                  {selectedItem.category}
                </div>
              </div>

              {/* Actions & Wearing info */}
              <div className="bg-zinc-900/40 border border-zinc-850 rounded-2xl p-4 space-y-4 mb-6 text-xs">
                
                <div className="flex justify-between items-center">
                  <div>
                    <span className="text-zinc-500 font-semibold block uppercase text-[9px] tracking-wider">Times Worn</span>
                    <span className="text-sm font-bold text-white mt-0.5 block">{selectedItem.times_worn} times</span>
                  </div>
                  
                  {/* Mark worn today action */}
                  <button
                    onClick={() => markWornToday(selectedItem.id)}
                    className="bg-indigo-600/10 border border-indigo-500/20 hover:bg-indigo-600/20 text-indigo-300 font-bold px-3 py-1.5 rounded-lg transition-all flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    Wore Today
                  </button>
                </div>

                <div className="flex justify-between border-t border-zinc-850/60 pt-3 text-[10px] text-zinc-500">
                  <span>Last Worn: <strong className="text-zinc-300">{selectedItem.last_worn ? new Date(selectedItem.last_worn).toLocaleDateString() : 'Never'}</strong></span>
                  <span>Created: {new Date(selectedItem.created_at).toLocaleDateString()}</span>
                </div>
              </div>

              {/* Meta details details list */}
              <div className="space-y-4 text-xs text-zinc-400">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-zinc-900/40 border border-zinc-850 rounded-xl p-3">
                    <span className="text-zinc-500 block font-semibold">Brand</span>
                    <span className="font-bold text-zinc-200 mt-1 block">{selectedItem.brand || 'No Brand'}</span>
                  </div>
                  
                  <div className="bg-zinc-900/40 border border-zinc-850 rounded-xl p-3">
                    <span className="text-zinc-500 block font-semibold">Size</span>
                    <span className="font-bold text-zinc-200 mt-1 block">{selectedItem.size || 'Not set'}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-zinc-900/40 border border-zinc-850 rounded-xl p-3 flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full border border-white/5 shrink-0" style={{ backgroundColor: selectedItem.color ? CURATED_COLORS.find(c => c.name === selectedItem.color)?.hex || '#ccc' : '#ccc' }} />
                    <div>
                      <span className="text-zinc-500 block font-semibold">Color</span>
                      <span className="font-bold text-zinc-200 block">{selectedItem.color || 'Not set'}</span>
                    </div>
                  </div>
                  
                  <div className="bg-zinc-900/40 border border-zinc-850 rounded-xl p-3">
                    <span className="text-zinc-500 block font-semibold">Value</span>
                    <span className="font-bold text-indigo-400 mt-0.5 block">₹{selectedItem.purchase_price || '0'} INR</span>
                  </div>
                </div>

                {/* Tags */}
                {selectedItem.tags?.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="text-[10px] text-zinc-500 font-extrabold uppercase tracking-wide">Style Tags</span>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedItem.tags.map((t) => (
                        <span key={t} className="bg-zinc-900 border border-zinc-800 text-zinc-300 px-2.5 py-1 rounded-lg">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Notes */}
                {selectedItem.notes && (
                  <div className="bg-zinc-900/40 border border-zinc-850 rounded-2xl p-4">
                    <span className="text-[10px] text-zinc-500 font-extrabold uppercase tracking-wide block mb-1">Stylist Notes</span>
                    <p className="text-[11px] leading-relaxed text-zinc-300 italic">
                      "{selectedItem.notes}"
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Action buttons (Delete) */}
            <div className="mt-8 pt-4 border-t border-zinc-900">
              <button
                onClick={() => deleteItem(selectedItem.id)}
                className="w-full flex items-center justify-center gap-1.5 py-3 rounded-xl bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500 text-rose-400 hover:text-white transition-all text-xs font-bold"
              >
                <Trash2 className="w-4 h-4" />
                Delete Garment
              </button>
            </div>
          </motion.aside>
        )}

      </AnimatePresence>

    </div>
  )
}
