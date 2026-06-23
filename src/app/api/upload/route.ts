import { uploadImage } from '@/lib/cloudinary'
import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  try {
    // Authenticate the user
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get('file') as File | null
    const folder = (formData.get('folder') as string) || 'general'

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 })
    }

    // Size limit check: 10MB (10 * 1024 * 1024 bytes)
    const MAX_SIZE = 10 * 1024 * 1024
    if (file.size > MAX_SIZE) {
      return NextResponse.json(
        { error: 'File size exceeds the 10MB limit' },
        { status: 400 }
      )
    }

    // Allowed mime types check
    const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp']
    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: 'Invalid file type. Only JPEG, PNG, and WEBP images are allowed.' },
        { status: 400 }
      )
    }

    // Append user.id to folder to isolate user assets
    const userFolder = `${folder}/${user.id}`

    // Upload to Cloudinary using the server-side utility
    const result = await uploadImage(file, userFolder)

    return NextResponse.json({
      url: result.url,
      public_id: result.public_id,
      width: result.width,
      height: result.height,
    })
  } catch (error: any) {
    console.error('Error in POST /api/upload:', error)
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 })
  }
}
