import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const updates = await request.json()

    // Initialize Supabase Server Client
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Update DB row
    const { data: item, error } = await supabase
      .from('wardrobe_items')
      .update({
        name: updates.name,
        category: updates.category,
        color: updates.color,
        brand: updates.brand,
        size: updates.size,
        purchase_price: updates.purchase_price,
        tags: updates.tags,
        notes: updates.notes,
        times_worn: updates.times_worn,
        last_worn: updates.last_worn,
      })
      .eq('id', id)
      .eq('user_id', user.id)
      .select('*')
      .single()

    if (error) throw error

    return NextResponse.json({ item })
  } catch (error: any) {
    console.error('Error in PUT /api/wardrobe/[id]:', error)
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 })
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Select the item first to get its image_url
    const { data: item, error: selectError } = await supabase
      .from('wardrobe_items')
      .select('image_url')
      .eq('id', id)
      .eq('user_id', user.id)
      .single()

    if (selectError) throw selectError

    // Delete database entry
    const { error: deleteError } = await supabase
      .from('wardrobe_items')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id)

    if (deleteError) throw deleteError

    // Clean up corresponding storage image
    if (item?.image_url && item.image_url.includes('wardrobe-images/')) {
      try {
        const parts = item.image_url.split('wardrobe-images/')
        if (parts.length > 1) {
          const pathWithParams = parts[1]
          const filePath = pathWithParams.split('?')[0] // remove signed queries
          
          await supabase.storage
            .from('wardrobe-images')
            .remove([decodeURIComponent(filePath)])
        }
      } catch (storageErr) {
        console.error('Failed to remove image from storage:', storageErr)
      }
    }

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('Error in DELETE /api/wardrobe/[id]:', error)
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 })
  }
}
