import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const color = searchParams.get('color')
    const sort = searchParams.get('sort') || 'newest'

    // Initialize Supabase Server Client
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    let query = supabase.from('wardrobe_items').select('*').eq('user_id', user.id)

    // Category filtering
    if (category && category !== 'all') {
      let cat = category.toLowerCase()
      // Map plural headers to standard singular database tags
      if (cat === 'accessories' || cat === 'accessory') {
        cat = 'accessory'
      } else if (cat === 'shoes') {
        cat = 'shoes'
      } else if (cat.endsWith('s')) {
        cat = cat.substring(0, cat.length - 1) // e.g. tops -> top, bottoms -> bottom
      }
      query = query.eq('category', cat)
    }

    // Color filtering
    if (color && color !== 'all') {
      query = query.eq('color', color)
    }

    // Sorting
    if (sort === 'oldest') {
      query = query.order('created_at', { ascending: true })
    } else if (sort === 'most-worn') {
      query = query.order('times_worn', { ascending: false })
    } else {
      query = query.order('created_at', { ascending: false })
    }

    const { data: items, error } = await query
    if (error) throw error

    return NextResponse.json({ items })
  } catch (error: any) {
    console.error('Error in GET /api/wardrobe:', error)
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const {
      name,
      category,
      color,
      brand,
      size,
      purchase_price,
      notes,
      tags,
      image_url,
    } = await request.json()

    if (!name || !category) {
      return NextResponse.json({ error: 'Missing name or category' }, { status: 400 })
    }

    // Insert database row
    const { data: item, error: dbError } = await supabase
      .from('wardrobe_items')
      .insert({
        user_id: user.id,
        name,
        category,
        color: color || '',
        brand: brand || '',
        size: size || '',
        purchase_price: purchase_price !== undefined ? Number(purchase_price) : undefined,
        image_url: image_url || 'https://images.unsplash.com/photo-1543087903-1ac2ec7aa8c5?w=400',
        tags: Array.isArray(tags) ? tags : [],
        notes: notes || '',
        times_worn: 0,
      })
      .select('*')
      .single()

    if (dbError) throw dbError

    return NextResponse.json({ item })
  } catch (error: any) {
    console.error('Error in POST /api/wardrobe:', error)
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 })
  }
}
