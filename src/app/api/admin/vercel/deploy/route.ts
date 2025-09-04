import { NextRequest, NextResponse } from 'next/server'

const VERCEL_ACCESS_TOKEN = process.env.VERCEL_ACCESS_TOKEN
const VERCEL_PROJECT_ID = process.env.VERCEL_PROJECT_ID

export async function POST(request: NextRequest) {
  try {
    if (!VERCEL_ACCESS_TOKEN || !VERCEL_PROJECT_ID) {
      return NextResponse.json(
        { error: 'Vercel configuration not found' },
        { status: 400 }
      )
    }

    const { envVariables } = await request.json()

    // Update environment variables in Vercel
    const updatePromises = envVariables.map(async (envVar: any) => {
      const response = await fetch(
        `https://api.vercel.com/v10/projects/${VERCEL_PROJECT_ID}/env`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${VERCEL_ACCESS_TOKEN}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            key: envVar.key,
            value: envVar.value,
            type: envVar.is_sensitive ? 'encrypted' : 'plain',
            target: ['production', 'preview', 'development']
          })
        }
      )

      if (!response.ok) {
        const error = await response.text()
        console.error(`Failed to update ${envVar.key}:`, error)
      }

      return response.ok
    })

    const results = await Promise.all(updatePromises)
    const successCount = results.filter(Boolean).length

    // Trigger deployment
    const deployResponse = await fetch(
      `https://api.vercel.com/v13/deployments`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${VERCEL_ACCESS_TOKEN}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: 'newomen-platform',
          project: VERCEL_PROJECT_ID,
          gitSource: {
            type: 'github',
            ref: 'main'
          }
        })
      }
    )

    if (!deployResponse.ok) {
      throw new Error('Failed to trigger deployment')
    }

    const deployment = await deployResponse.json()

    return NextResponse.json({
      success: true,
      updatedVariables: successCount,
      deploymentId: deployment.id,
      deploymentUrl: deployment.url
    })

  } catch (error: any) {
    console.error('Vercel deployment error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to deploy to Vercel' },
      { status: 500 }
    )
  }
}