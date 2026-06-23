import { NextResponse } from 'next/server'
import Razorpay from 'razorpay'

// Use test keys if env variables are not present for demo purposes
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_mockkey123456',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'mocksecretkey123456789012',
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    // For Stylist Pro, amount is 399 INR. Razorpay expects amount in paise (1 INR = 100 paise)
    const amount = 399 * 100 
    const currency = 'INR'

    const options = {
      amount: amount.toString(),
      currency,
      receipt: `receipt_order_${Date.now()}`,
    }

    // In a real scenario with valid keys, we would call razorpay.orders.create(options)
    // For this demonstration with a mock key, we will simulate the order creation response.
    let order;
    if (process.env.RAZORPAY_KEY_ID) {
      order = await razorpay.orders.create(options);
    } else {
      order = {
        id: `order_mock_${Math.random().toString(36).substring(7)}`,
        amount: options.amount,
        currency: options.currency,
        receipt: options.receipt,
        status: "created"
      }
    }

    return NextResponse.json(order)
  } catch (error: any) {
    console.error('Error creating Razorpay order:', error)
    return NextResponse.json(
      { error: 'Failed to create order' },
      { status: 500 }
    )
  }
}
