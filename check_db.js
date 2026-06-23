const { createClient } = require('@supabase/supabase-js')

const url = "https://ggoodmhrvwyyyrythsfp.supabase.co"
const anonKey = "sb_publishable_PAInJAmkjX9gvIJbUn9tkg_vVIFpLHX"

const supabase = createClient(url, anonKey)

async function test() {
  console.log("Testing Supabase connection and tables...")
  const { data, error } = await supabase.from('profiles').select('*').limit(1)
  console.log('profiles select error:', error)
  console.log('profiles select data:', data)

  const { data: vton, error: vtonError } = await supabase.from('try_on_results').select('*').limit(1)
  console.log('try_on_results select error:', vtonError)
  console.log('try_on_results select data:', vton)
}

test()
