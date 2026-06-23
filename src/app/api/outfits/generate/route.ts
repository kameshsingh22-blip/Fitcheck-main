import { groq, buildStyleProfile, parseOutfitJSON } from '@/lib/groq'
import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

async function generateAndParseOutfits(prompt: string): Promise<any[]> {
  try {
    const result = await groq.chat.completions.create({
      messages: [{ role: 'user', content: prompt }],
      model: 'llama-3.3-70b-versatile',
      response_format: { type: 'json_object' }
    })
    const text = result.choices[0]?.message?.content || ''
    return parseOutfitJSON(text)
  } catch (error) {
    console.warn('First attempt at generating/parsing outfits failed. Retrying once...', error)
    const result = await groq.chat.completions.create({
      messages: [{ role: 'user', content: prompt }],
      model: 'llama-3.3-70b-versatile',
      response_format: { type: 'json_object' }
    })
    const text = result.choices[0]?.message?.content || ''
    return parseOutfitJSON(text)
  }
}

export async function POST(request: Request) {
  try {
    const { occasion, category, budget } = await request.json()
    if (!occasion || !category || !budget) {
      return NextResponse.json(
        { error: 'Missing occasion, category, or budget parameters' },
        { status: 400 }
      )
    }

    // Authenticate and get user
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Fetch style profile
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle()

    const styleProfileText = profile 
      ? buildStyleProfile(profile) 
      : "No specific style preferences provided."

    const prompt = `Generate exactly 5 complete outfit recommendations.
Profile: ${styleProfileText}
Occasion: ${occasion}, Category: ${category}, Budget: ₹${budget}

CRITICAL: Respond with ONLY valid JSON. No markdown. No explanation.
Schema: {"outfits": [{name, style_notes, items:[{type,name,brand,price,color,description}], total_price}]}

Requirements: only use preferred colors, never use disliked colors,
keep total_price under budget, make all 5 outfits different.`

    const outfitsData = await generateAndParseOutfits(prompt)

    if (!Array.isArray(outfitsData) || outfitsData.length === 0) {
      throw new Error('AI returned an empty list or invalid array format.')
    }

    // Map the outfits for DB insertion
    const outfitsToInsert = outfitsData.map((outfit: any) => {
      const budgetUsed = outfit.total_price || outfit.items?.reduce(
        (sum: number, item: any) => sum + (Number(item.price) || 0),
        0
      ) || 0

      return {
        user_id: user.id,
        name: outfit.name || `${category} Style Outfit`,
        occasion: occasion,
        category: category,
        budget_used: Math.round(budgetUsed),
        items: outfit.items || [],
        style_notes: outfit.style_notes || '',
        is_public: false,
      }
    })

    const { data: insertedOutfits, error: insertError } = await supabase
      .from('outfits')
      .insert(outfitsToInsert)
      .select('*')

    if (insertError) {
      console.error('Error inserting outfits:', insertError)
      throw insertError
    }

    return NextResponse.json({ outfits: insertedOutfits })
  } catch (error: any) {
    console.error('Error in POST /api/outfits/generate:', error)
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 })
  }
}
