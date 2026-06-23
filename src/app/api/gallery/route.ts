import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const occasion = searchParams.get('occasion')
    const style = searchParams.get('style')
    const search = searchParams.get('search')
    const cursor = searchParams.get('cursor')
    const myPosts = searchParams.get('my_posts') === 'true'

    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    // Check if user is admin
    let isAdmin = false
    if (user) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('is_admin')
        .eq('id', user.id)
        .single()
      if (profile?.is_admin) {
        isAdmin = true
      }
    }

    const showFlagged = searchParams.get('show_flagged') === 'true' && isAdmin

    // Query gallery_posts, joining profiles and outfits
    let query = supabase
      .from('gallery_posts')
      .select(`
        *,
        profiles (
          full_name,
          avatar_url
        ),
        outfits (
          id,
          occasion,
          category,
          budget_used,
          items,
          style_notes
        )
      `)

    if (myPosts) {
      if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
      }
      query = query.eq('user_id', user.id)
    } else {
      query = query.eq('is_public', true)
    }

    if (!showFlagged) {
      query = query.eq('is_flagged', false)
    }

    // Apply occasion filter
    if (occasion && occasion !== 'all') {
      query = query.eq('occasion_tag', occasion)
    }

    // Apply style filter
    if (style && style !== 'all') {
      query = query.eq('style_tag', style)
    }

    // Apply search query (checks caption, occasion_tag, style_tag)
    if (search) {
      query = query.or(`caption.ilike.%${search}%,occasion_tag.ilike.%${search}%,style_tag.ilike.%${search}%`)
    }

    // Apply cursor-based pagination
    if (cursor) {
      query = query.lt('created_at', cursor)
    }

    // Limit to 21 to check if there is a next page
    query = query.order('created_at', { ascending: false }).limit(21)

    const { data: posts, error } = await query
    if (error) throw error

    let nextCursor: string | null = null
    let results = posts || []

    if (results.length > 20) {
      nextCursor = results[19].created_at
      results = results.slice(0, 20)
    }

    // If user is authenticated, determine which posts they have liked
    let likedPostIds: string[] = []
    if (user) {
      const { data: likes } = await supabase
        .from('post_likes')
        .select('post_id')
        .eq('user_id', user.id)

      if (likes) {
        likedPostIds = likes.map((l: any) => l.post_id)
      }
    }

    const postsWithLikedStatus = results.map((post: any) => ({
      ...post,
      is_liked: likedPostIds.includes(post.id),
    }))

    return NextResponse.json({
      posts: postsWithLikedStatus,
      nextCursor,
    })
  } catch (error: any) {
    console.error('Error in GET /api/gallery:', error)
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

    const { outfit_id, caption, occasion_tag, style_tag, is_public = true } = await request.json()

    if (!outfit_id) {
      return NextResponse.json({ error: 'Missing outfit ID' }, { status: 400 })
    }

    // Insert the gallery post
    const { data: post, error } = await supabase
      .from('gallery_posts')
      .insert({
        user_id: user.id,
        outfit_id,
        caption,
        occasion_tag,
        style_tag,
        is_public,
      })
      .select(`
        *,
        profiles (
          full_name,
          avatar_url
        ),
        outfits (
          id,
          occasion,
          category,
          budget_used,
          items,
          style_notes
        )
      `)
      .single()

    if (error) throw error

    return NextResponse.json({ post })
  } catch (error: any) {
    console.error('Error in POST /api/gallery:', error)
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 })
  }
}
