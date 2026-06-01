import { NextRequest, NextResponse } from 'next/server'
import { runAutomation } from '@/lib/automation/engine'

export const runtime = 'nodejs'
export const maxDuration = 300 // 5 minutes

export async function POST(request: NextRequest) {
  // Verify automation secret
  const authHeader = request.headers.get('authorization')
  const secret = process.env.AUTOMATION_SECRET

  if (!secret || authHeader !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    console.log('[API] Automation triggered')
    const result = await runAutomation()

    return NextResponse.json({
      success: true,
      result,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error('[API] Automation error:', error)
    return NextResponse.json(
      { error: 'Automation failed', details: String(error) },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get('authorization')
  const secret = process.env.AUTOMATION_SECRET

  if (!secret || authHeader !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  return NextResponse.json({ status: 'ok', message: 'Automation endpoint ready' })
}
