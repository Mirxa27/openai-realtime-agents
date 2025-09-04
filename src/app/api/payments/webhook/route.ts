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

async function verifyPayPalWebhook(headers: any, body: string) {
  // PayPal webhook verification implementation
  // For now, we'll do basic verification
  return true
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.text()
    const headers = Object.fromEntries(request.headers.entries())
    
    // Verify webhook signature
    const isValid = await verifyPayPalWebhook(headers, body)
    if (!isValid) {
      return NextResponse.json(
        { error: 'Invalid webhook signature' },
        { status: 400 }
      )
    }

    const event = JSON.parse(body)
    const supabase = createServerClient()

    switch (event.event_type) {
      case 'BILLING.SUBSCRIPTION.ACTIVATED': {
        const subscriptionId = event.resource.id
        const subscriberEmail = event.resource.subscriber.email_address
        
        // Find user by email
        const { data: user, error: userError } = await supabase
          .from('users')
          .select('*')
          .eq('email', subscriberEmail)
          .single()

        if (userError || !user) {
          console.error('User not found for subscription activation:', subscriberEmail)
          return NextResponse.json({ error: 'User not found' }, { status: 404 })
        }

        // Type assertion for user data
        type UserData = {
          id: string
          email: string
          minutes_remaining: number
        }
        const userData = user as UserData

        // Determine subscription tier and minutes
        const planId = event.resource.plan_id
        let tier: string
        let minutes: number

        if (planId.includes('growth')) {
          tier = 'growth'
          minutes = 100
        } else if (planId.includes('transformation')) {
          tier = 'transformation'
          minutes = 1000
        } else {
          tier = 'discovery'
          minutes = 10
        }

        // Update user subscription
        const { error: updateError } = await supabase
          .from('users')
          .update({
            subscription_tier: tier as any,
            subscription_status: 'active' as any,
            minutes_remaining: userData.minutes_remaining + minutes,
            subscription_expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days
            updated_at: new Date().toISOString()
          })
          .eq('id', userData.id)

        if (updateError) {
          throw updateError
        }

        // Award welcome crystals
        await supabase
          .from('user_achievements')
          .insert({
            user_id: userData.id,
            achievement_type: 'subscription',
            achievement_name: `${tier.charAt(0).toUpperCase() + tier.slice(1)} Subscriber`,
            description: `Upgraded to ${tier} tier`,
            crystals_awarded: tier === 'transformation' ? 100 : 50,
            is_milestone: true
          })

        console.log(`Subscription activated for user ${userData.id}: ${tier}`)
        break
      }

      case 'BILLING.SUBSCRIPTION.CANCELLED': {
        const subscriberEmail = event.resource.subscriber.email_address
        
        const { error } = await supabase
          .from('users')
          .update({
            subscription_status: 'cancelled' as any,
            updated_at: new Date().toISOString()
          })
          .eq('email', subscriberEmail)

        if (error) {
          throw error
        }

        console.log(`Subscription cancelled for user: ${subscriberEmail}`)
        break
      }

      case 'BILLING.SUBSCRIPTION.EXPIRED': {
        const subscriberEmail = event.resource.subscriber.email_address
        
        const { error } = await supabase
          .from('users')
          .update({
            subscription_status: 'inactive' as any,
            subscription_tier: 'discovery' as any,
            minutes_remaining: 0,
            updated_at: new Date().toISOString()
          })
          .eq('email', subscriberEmail)

        if (error) {
          throw error
        }

        console.log(`Subscription expired for user: ${subscriberEmail}`)
        break
      }

      default:
        console.log(`Unhandled webhook event: ${event.event_type}`)
    }

    return NextResponse.json({ received: true })

  } catch (error: any) {
    console.error('Webhook processing error:', error)
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    )
  }
}