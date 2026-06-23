import { groq } from '@/lib/groq'
import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  try {
    const { messages } = await request.json()
    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ error: 'Messages array is required' }, { status: 400 })
    }

    // Initialize Supabase Server Client
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Retrieve user's style profile
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()

    // Extract profile values or fall back to defaults
    const full_name = profile?.full_name || 'Client'
    const body_shape = profile?.body_shape || 'Not specified'
    const skin_tone = profile?.skin_tone || 'Not specified'
    const gender = profile?.gender || 'Not specified'
    const age_range = profile?.age_range || 'Not specified'
    const budget_min = profile?.budget_min ?? 0
    const budget_max = profile?.budget_max ?? 0
    const preferred_colors = Array.isArray(profile?.preferred_colors) && profile.preferred_colors.length > 0
      ? profile.preferred_colors.join(', ')
      : 'None'
    const disliked_colors = Array.isArray(profile?.disliked_colors) && profile.disliked_colors.length > 0
      ? profile.disliked_colors.join(', ')
      : 'None'
    const preferred_brands = Array.isArray(profile?.preferred_brands) && profile.preferred_brands.length > 0
      ? profile.preferred_brands.join(', ')
      : 'None'
    const style_goals = profile?.style_goals || 'Not specified'

    // System prompt exactly as requested
    const systemPrompt = `You are FitCheck, a world-class personal fashion stylist. 
Client profile — Name: ${full_name}, Body shape: ${body_shape}, Skin tone: ${skin_tone}, 
Gender: ${gender}, Age: ${age_range}, Budget: ₹${budget_min}–₹${budget_max}, 
Preferred colors: ${preferred_colors}, Avoid colors: ${disliked_colors}, 
Brands: ${preferred_brands}, Goals: ${style_goals}.
Rules: give specific actionable advice, recommend real brands within budget, 
always suggest top+bottom+shoes+accessory, max 4 short paragraphs, 
never recommend disliked colors.`

    // Transform client messages into standard Groq Content format
    const groqMessages = [
      { role: 'system', content: systemPrompt },
      ...messages.map((msg: any) => ({
        role: msg.role === 'assistant' ? 'assistant' : msg.role,
        content: msg.content || ''
      }))
    ]

    // Call chat completion
    const streamResult = await groq.chat.completions.create({
      messages: groqMessages as any,
      model: 'llama-3.3-70b-versatile',
      stream: true,
    })

    // Encode text chunks into text/event-stream SSE structure
    const encoder = new TextEncoder()
    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of streamResult) {
            const text = chunk.choices[0]?.delta?.content || ''
            if (text) {
              controller.enqueue(encoder.encode(`data: ${JSON.stringify(text)}\n\n`))
            }
          }
          controller.close()
        } catch (err) {
          controller.error(err)
        }
      },
    })

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    })
  } catch (error: any) {
    console.error('Error in POST /api/chat:', error)
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 })
  }
}
