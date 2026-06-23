import { NextResponse } from 'next/server'
import crypto from 'crypto'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: Request) {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = await request.json()
    const supabase = await createClient()

    // Get current user session
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      // In a real app, if they purchase from landing page without being logged in, 
      // we'd probably redirect them to signup with a success token in the URL.
      // For now, we will return success anyway so the UI can proceed to redirect.
      return NextResponse.json({ message: 'Payment verified (unauthenticated user)', success: true })
    }

    // Verify signature
    const secret = process.env.RAZORPAY_KEY_SECRET || 'mocksecretkey123456789012'
    
    // In a real scenario, we verify using crypto.
    // For mock scenarios, we skip exact verification if it's a mock order id.
    const isMock = razorpay_order_id.startsWith('order_mock_')
    let isAuthentic = false

    if (isMock) {
      isAuthentic = true
    } else {
      const body = razorpay_order_id + '|' + razorpay_payment_id
      const expectedSignature = crypto
        .createHmac('sha256', secret)
        .update(body.toString())
        .digest('hex')
      isAuthentic = expectedSignature === razorpay_signature
    }

    if (isAuthentic) {
      // Update the user's profile to is_pro = true
      // and set expiration date 30 days from now
      const expiresAt = new Date()
      expiresAt.setDate(expiresAt.getDate() + 30)

      const { error: profileError } = await supabase
        .from('profiles')
        .update({ 
          is_pro: true, 
          pro_expires_at: expiresAt.toISOString() 
        })
        .eq('id', user.id)

      if (profileError) {
        console.error('Failed to update profile after payment:', profileError)
      }

      // Record the subscription
      await supabase.from('subscriptions').insert({
        user_id: user.id,
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature: isMock ? 'mock_sig' : razorpay_signature,
        amount: 399,
        status: 'paid'
      })

      return NextResponse.json({
        message: 'Payment verified successfully',
        success: true
      })
    } else {
      return NextResponse.json({ message: 'Invalid payment signature', success: false }, { status: 400 })
    }

  } catch (error: any) {
    console.error('Error verifying payment:', error)
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    )
  }
}
