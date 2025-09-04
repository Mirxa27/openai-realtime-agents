import { NextRequest, NextResponse } from 'next/server'

const VERCEL_ACCESS_TOKEN = process.env.VERCEL_ACCESS_TOKEN
const VERCEL_PROJECT_ID = process.env.VERCEL_PROJECT_ID

export async function GET() {
  try {
    if (!VERCEL_ACCESS_TOKEN || !VERCEL_PROJECT_ID) {
      return NextResponse.json(
        { error: 'Vercel configuration not found' },
        { status: 400 }
      )
    }

    // Fetch current environment variables from Vercel
    const response = await fetch(
      `https://api.vercel.com/v10/projects/${VERCEL_PROJECT_ID}/env`,
      {
        headers: {
          'Authorization': `Bearer ${VERCEL_ACCESS_TOKEN}`,
        },
      }
    )

    if (!response.ok) {
      throw new Error('Failed to fetch environment variables from Vercel')
    }

    const data = await response.json()

    return NextResponse.json({
      success: true,
      envVars: data.envs || []
    })

  } catch (error: any) {
    console.error('Vercel env fetch error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to fetch environment variables' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!VERCEL_ACCESS_TOKEN || !VERCEL_PROJECT_ID) {
      return NextResponse.json(
        { error: 'Vercel configuration not found' },
        { status: 400 }
      )
    }

    const { key, value, target = ['production', 'preview', 'development'] } = await request.json()

    // Create or update environment variable in Vercel
    const response = await fetch(
      `https://api.vercel.com/v10/projects/${VERCEL_PROJECT_ID}/env`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${VERCEL_ACCESS_TOKEN}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          key,
          value,
          type: 'encrypted',
          target
        })
      }
    )

    if (!response.ok) {
      const error = await response.text()
      throw new Error(`Failed to update environment variable: ${error}`)
    }

    const data = await response.json()

    return NextResponse.json({
      success: true,
      envVar: data
    })

  } catch (error: any) {
    console.error('Vercel env update error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to update environment variable' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    if (!VERCEL_ACCESS_TOKEN || !VERCEL_PROJECT_ID) {
      return NextResponse.json(
        { error: 'Vercel configuration not found' },
        { status: 400 }
      )
    }

    const { envVarId } = await request.json()

    // Delete environment variable from Vercel
    const response = await fetch(
      `https://api.vercel.com/v10/projects/${VERCEL_PROJECT_ID}/env/${envVarId}`,
      {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${VERCEL_ACCESS_TOKEN}`,
        },
      }
    )

    if (!response.ok) {
      throw new Error('Failed to delete environment variable from Vercel')
    }

    return NextResponse.json({
      success: true
    })

  } catch (error: any) {
    console.error('Vercel env delete error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to delete environment variable' },
      { status: 500 }
    )
  }
}