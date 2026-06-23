import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(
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

    // Check if the user has already liked this post
    const { data: existingLike, error: selectError } = await supabase
      .from('post_likes')
      .select('*')
      .eq('user_id', user.id)
      .eq('post_id', id)
      .maybeSingle()

    if (selectError) throw selectError

    let liked = false

    if (existingLike) {
      // Unlike: Delete the like entry
      const { error: deleteError } = await supabase
        .from('post_likes')
        .delete()
        .eq('id', existingLike.id)

      if (deleteError) throw deleteError

      // Decrement the likes count on the post
      const { error: rpcError } = await supabase.rpc('decrement_likes', { target_post_id: id })
      if (rpcError) throw rpcError

      liked = false
    } else {
      // Like: Insert a new like entry
      const { error: insertError } = await supabase
        .from('post_likes')
        .insert({
          user_id: user.id,
          post_id: id,
        })

      if (insertError) throw insertError

      // Increment the likes count on the post
      const { error: rpcError } = await supabase.rpc('increment_likes', { target_post_id: id })
      if (rpcError) throw rpcError

      liked = true
    }

    // Fetch the updated likes count from the post
    const { data: updatedPost, error: postError } = await supabase
      .from('gallery_posts')
      .select('likes_count')
      .eq('id', id)
      .single()

    if (postError) throw postError

    return NextResponse.json({
      liked,
      likes_count: updatedPost?.likes_count ?? 0,
    })
  } catch (error: any) {
    console.error('Error in POST /api/gallery/[id]/like:', error)
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 })
  }
}
