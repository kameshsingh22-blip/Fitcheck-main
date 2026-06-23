import Groq from 'groq-sdk'

// Initialize the Groq SDK
const apiKey = process.env.GROQ_API_KEY
if (!apiKey) {
  console.warn('Warning: GROQ_API_KEY is not defined in the environment variables.')
}

export const groq = new Groq({ apiKey: apiKey || '' })

/**
 * Formats a user profile into a detailed style profile brief string.
 */
export function buildStyleProfile(profile: any): string {
  if (!profile) return 'No profile provided.'

  const {
    full_name,
    body_shape,
    skin_tone,
    gender,
    age_range,
    budget_min,
    budget_max,
    preferred_colors,
    disliked_colors,
    preferred_brands,
    style_goals,
  } = profile

  const prefColors = Array.isArray(preferred_colors) ? preferred_colors.join(', ') : 'None'
  const avoidColors = Array.isArray(disliked_colors) ? disliked_colors.join(', ') : 'None'
  const brands = Array.isArray(preferred_brands) ? preferred_brands.join(', ') : 'None'

  return `Name: ${full_name || 'Client'}
Gender: ${gender || 'Not specified'}
Age Range: ${age_range || 'Not specified'}
Body Shape: ${body_shape || 'Not specified'}
Skin Tone: ${skin_tone || 'Not specified'}
Budget: ₹${budget_min ?? 0}–₹${budget_max ?? 0}
Preferred Colors: ${prefColors}
Avoid/Disliked Colors (NEVER recommend these): ${avoidColors}
Preferred Brands: ${brands}
Style Goals: ${style_goals || 'Not specified'}`
}

/**
 * Safely parses the raw string response from the LLM, stripping any markdown fences if present.
 */
export function parseOutfitJSON(raw: string): any[] {
  let cleaned = raw.trim()

  // Remove markdown JSON code blocks if present
  if (cleaned.startsWith('```')) {
    // Regex to match markdown code block prefix/suffix
    cleaned = cleaned.replace(/^```json\s*/i, '').replace(/```$/, '').trim()
  }

  try {
    const parsed = JSON.parse(cleaned)
    if (parsed.outfits && Array.isArray(parsed.outfits)) {
      return parsed.outfits
    }
    return Array.isArray(parsed) ? parsed : [parsed]
  } catch (error) {
    console.error('Failed to parse Outfit JSON from Groq response:', error)
    console.error('Raw content was:', raw)
    throw new Error('Invalid JSON format returned from AI model')
  }
}
