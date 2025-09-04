import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/app/lib/supabase'

const PAYPAL_CLIENT_ID = process.env.PAYPAL_CLIENT_ID
const PAYPAL_CLIENT_SECRET = process.env.PAYPAL_CLIENT_SECRET
const PAYPAL_BASE_URL = process.env.PAYPAL_ENVIRONMENT === 'production' 
  ? 'https://api.paypal.com' 
  : 'https://api.sandbox.paypal.com'

async function getPayPalAccessToken() {
  const auth = Buffer.from(`${PAYPAL_CLIENT_ID}:${PAYPAL_CLIENT_SECRET}`).toString('base64')
  
  const response = await fetch(`${PAYPAL_BASE_URL}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      'Authorization': `Basic ${auth}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials'
  })

  const data = await response.json()
  return data.access_token
}

export async function POST(request: NextRequest) {
  try {
    const { tier, userId } = await request.json()
    
    if (!tier || !userId) {
      return NextResponse.json(
        { error: 'Missing required parameters' },
        { status: 400 }
      )
    }

    const supabase = createServerClient()

    // Verify user exists
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single()

    if (userError || !user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Type assertion for user data
    type UserData = {
      id: string
      email: string
      full_name?: string
      subscription_tier: string
      minutes_remaining: number
    }
    const userData = user as UserData

    // Get subscription details
    const subscriptionPlans = {
      growth: {
        name: 'Growth Tier',
        price: '22.00',
        minutes: 100,
        description: 'Accelerate your personal journey with 100 minutes'
      },
      transformation: {
        name: 'Transformation Tier', 
        price: '222.00',
        minutes: 1000,
        description: 'Deep, sustained transformation with 1000 minutes'
      }
    }

    const plan = subscriptionPlans[tier as keyof typeof subscriptionPlans]
    if (!plan) {
      return NextResponse.json(
        { error: 'Invalid subscription tier' },
        { status: 400 }
      )
    }

    // Get PayPal access token
    const accessToken = await getPayPalAccessToken()

    // Create PayPal subscription
    const subscriptionData = {
      plan_id: `newomen-${tier}`, // You'll need to create these plans in PayPal dashboard
      subscriber: {
        name: {
          given_name: userData.full_name?.split(' ')[0] || 'User',
          surname: userData.full_name?.split(' ').slice(1).join(' ') || ''
        },
        email_address: userData.email
      },
      application_context: {
        brand_name: 'Newomen',
        locale: 'en-US',
        shipping_preference: 'NO_SHIPPING',
        user_action: 'SUBSCRIBE_NOW',
        payment_method: {
          payer_selected: 'PAYPAL',
          payee_preferred: 'IMMEDIATE_PAYMENT_REQUIRED'
        },
        return_url: `${process.env.NEXTAUTH_URL}/payment/success`,
        cancel_url: `${process.env.NEXTAUTH_URL}/payment/cancel`
      }
    }

    const paypalResponse = await fetch(`${PAYPAL_BASE_URL}/v1/billing/subscriptions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'PayPal-Request-Id': `newomen-${userId}-${Date.now()}`
      },
      body: JSON.stringify(subscriptionData)
    })

    const subscription = await paypalResponse.json()

    if (!paypalResponse.ok) {
      throw new Error(subscription.message || 'PayPal subscription creation failed')
    }

    // Store subscription info in database
    const { error: updateError } = await supabase
      .from('users')
      .update({
        subscription_tier: tier as any,
        subscription_status: 'pending' as any,
        updated_at: new Date().toISOString()
      })
      .eq('id', userId)

    if (updateError) {
      throw updateError
    }

    // Get approval URL
    const approvalUrl = subscription.links.find((link: any) => link.rel === 'approve')?.href

    return NextResponse.json({
      subscriptionId: subscription.id,
      approvalUrl,
      plan
    })

  } catch (error: any) {
    console.error('Subscription creation error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to create subscription' },
      { status: 500 }
    )
  }
}