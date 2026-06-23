const { createClient } = require('@supabase/supabase-js')

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

const supabase = createClient(url, anonKey)

async function test() {
  const dummyPostId = '00000000-0000-0000-0000-000000000000'
  
  console.log('Testing increment_likes with target_post_id...')
  const { error: err1 } = await supabase.rpc('increment_likes', { target_post_id: dummyPostId })
  console.log('Error with target_post_id:', err1 ? err1.message : 'None')

  console.log('Testing increment_likes with post_id...')
  const { error: err2 } = await supabase.rpc('increment_likes', { post_id: dummyPostId })
  console.log('Error with post_id:', err2 ? err2.message : 'None')
}

test()
