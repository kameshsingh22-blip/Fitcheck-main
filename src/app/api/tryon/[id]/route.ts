import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { deleteImage } from '@/lib/cloudinary-helpers'

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    if (!id) {
      return NextResponse.json({ error: 'Missing try-on ID' }, { status: 400 })
    }

    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get the record to find the image URL
    const { data: record, error: fetchError } = await supabase
      .from('try_on_results')
      .select('*')
      .eq('id', id)
      .eq('user_id', user.id)
      .single()

    if (fetchError || !record) {
      return NextResponse.json({ error: 'Record not found' }, { status: 404 })
    }

    // Attempt to delete from Cloudinary if it's a Cloudinary URL
    // public_id can be extracted from the URL or we can try to find it.
    // Cloudinary URLs usually look like: https://res.cloudinary.com/.../upload/v1234/folder/public_id.jpg
    if (record.result_image_url && record.result_image_url.includes('cloudinary.com')) {
      try {
        const parts = record.result_image_url.split('/')
        const filename = parts[parts.length - 1]
        const folder = parts[parts.length - 2]
        const publicId = `${folder}/${filename.split('.')[0]}`
        await deleteImage(publicId)
      } catch (err) {
        console.warn('Failed to delete image from Cloudinary during try-on deletion:', err)
      }
    }

    // Delete from Supabase
    const { error: deleteError } = await supabase
      .from('try_on_results')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id)

    if (deleteError) {
      throw deleteError
    }

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('Error deleting try-on result:', error)
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 })
  }
}
