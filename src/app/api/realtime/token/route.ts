import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { userId, culturalPreference, personalityType, focusAreas } = body

    // Generate ephemeral token using the new client secrets endpoint
    const response = await fetch('https://api.openai.com/v1/realtime/client_secrets', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        session: {
          type: 'realtime',
          model: 'gpt-4o-realtime',
          voice: 'alloy',
          instructions: `
            You are NewMe, the emotionally intelligent AI companion for the Newomen platform.
            
            User Context:
            - Cultural Preference: ${culturalPreference || 'global'}
            - Personality Type: ${personalityType || 'exploring'}
            - Focus Areas: ${focusAreas?.join(', ') || 'general growth'}
            
            Adapt your responses based on this context while maintaining your core identity as a supportive, 
            wise, and culturally-sensitive companion focused on women's personal growth and narrative identity exploration.
            
            Keep responses conversational and natural for voice interaction. Use shorter sentences that flow well when spoken.
            Be warm, empathetic, and encouraging while helping users explore their personal stories and growth opportunities.
          `,
          modalities: ['text', 'audio'],
          temperature: 0.7,
        }
      })
    })

    if (!response.ok) {
      throw new Error('Failed to create realtime session')
    }

    const sessionData = await response.json()

    return NextResponse.json({
      token: sessionData.client_secret.value,
      expires_at: sessionData.expires_at
    })

  } catch (error: any) {
    console.error('Error creating realtime session:', error)
    return NextResponse.json(
      { error: 'Failed to create session' },
      { status: 500 }
    )
  }
}