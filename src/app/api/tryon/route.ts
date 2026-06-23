import { queueVirtualTryOn } from '@/lib/hf-vton'
import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    // Authenticate user
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    let personUrl = ''
    let garmentUrl = ''
    let resultImageUrl = ''

    // Parse JSON body containing Cloudinary image URLs
    const { person_image_url, garment_image_url } = await request.json()

    if (!person_image_url || !garment_image_url) {
      return NextResponse.json(
        { error: 'Missing person_image_url or garment_image_url parameter' },
        { status: 400 }
      )
    }

    personUrl = person_image_url
    garmentUrl = garment_image_url

    // Query Hugging Face Gradio Space (yisol/IDM-VTON)
    try {
      const response: any = await queueVirtualTryOn({
        modelImageUrl: personUrl,
        garmentImageUrl: garmentUrl,
        description: 'Virtual Try On',
      })

      resultImageUrl = response.images?.[0]?.url || response.image_url || ''
      if (!resultImageUrl) {
        throw new Error('Hugging Face VTON model did not return a valid result image URL')
      }

      // The URL returned from HF Gradio is temporary and will expire, breaking the history feed.
      // We must fetch it and upload it to our Cloudinary storage for permanent keeping.
      console.log('Downloading temporary HF image to permanent storage:', resultImageUrl)
      const imgRes = await fetch(resultImageUrl)
      if (!imgRes.ok) {
        throw new Error('Failed to download temporary image from Hugging Face space')
      }
      
      const arrayBuffer = await imgRes.arrayBuffer()
      const buffer = Buffer.from(arrayBuffer)
      
      const { uploadImage } = await import('@/lib/cloudinary')
      const uploadResult = await uploadImage(buffer, 'tryon-results')
      
      resultImageUrl = uploadResult.url
      console.log('Successfully saved permanent VTON image:', resultImageUrl)
    } catch (hfErr: any) {
      console.error('Hugging Face API call failed:', hfErr)
      throw new Error(`Hugging Face service error: ${hfErr.message || hfErr}`)
    }

    // Save transaction to public.try_on_results
    const { data: insertedRow, error: dbError } = await supabase
      .from('try_on_results')
      .insert({
        user_id: user.id,
        person_image_url: personUrl,
        garment_image_url: garmentUrl,
        result_image_url: resultImageUrl,
        status: 'completed',
      })
      .select('*')
      .single()

    if (dbError) {
      console.error('DB Insert Error:', dbError)
      // If DB fails (e.g. migration wasn't run yet), return the values directly
      return NextResponse.json({
        id: Math.random().toString(36).substring(7),
        person_image_url: personUrl,
        garment_image_url: garmentUrl,
        result_image_url: resultImageUrl,
        status: 'completed',
      })
    }

    return NextResponse.json({
      ...insertedRow,
    })
  } catch (error: any) {
    console.error('Error in VTON route handler:', error)
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 })
  }
}
