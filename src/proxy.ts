import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // IMPORTANT: Do not use supabase.auth.getSession() — it reads from
  // potentially stale storage. getUser() sends a request to the Supabase
  // Auth server every time to revalidate the Auth token.
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const url = request.nextUrl.clone()

  // Define protected paths that require authentication
  const protectedPaths = [
    '/onboarding',
    '/stylist',
    '/outfits',
    '/tryon',
    '/wardrobe',
    '/gallery',
    '/admin',
    '/dashboard',
    '/profile',
  ]
  const isProtected = protectedPaths.some((path) => url.pathname.startsWith(path))

  if (isProtected) {
    if (!user) {
      url.pathname = '/login'
      return NextResponse.redirect(url)
    }

    // Redirect /dashboard to /stylist as the main app entry
    if (url.pathname === '/dashboard') {
      url.pathname = '/stylist'
      return NextResponse.redirect(url)
    }

    // Gate admin paths — check is_admin flag on the profile
    if (url.pathname.startsWith('/admin')) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('is_admin')
        .eq('id', user.id)
        .single()

      if (!profile || !profile.is_admin) {
        url.pathname = '/stylist'
        return NextResponse.redirect(url)
      }
    }
  } else {
    // Redirect authenticated users away from auth pages
    if (user && (url.pathname === '/login' || url.pathname === '/signup')) {
      url.pathname = '/stylist'
      return NextResponse.redirect(url)
    }
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization)
     * - favicon.ico
     * - Static assets (svg, png, jpg, etc.)
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
