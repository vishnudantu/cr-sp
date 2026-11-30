import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { mfaService, mfaAttemptKey, mfaLoginRateLimiter } from '@/lib/mfa'
import { ApiError, errorResponse } from '@/lib/api'
import { getSession, hasPermission } from '@/lib/auth'

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const session = await getSession()
    const body = await request.json()
    const path = body?.path

    // Allow verify during login flow without session (pre-session challenge)
    if (path === 'verify') {
      const { userId, code } = body
      if (!userId || !code) {
        return NextResponse.json({ success: false, error: 'userId and code are required' }, { status: 400 })
      }
      const valid = await mfaService.verify(userId, code)
      if (!valid) {
        await mfaLoginRateLimiter.fail(mfaAttemptKey(body?.email ?? ''))
        return NextResponse.json({ success: false, error: 'Invalid MFA code' }, { status: 401 })
      }
      await mfaLoginRateLimiter.succeed(mfaAttemptKey(body?.email ?? ''))
      return NextResponse.json({ success: true })
    }

    // All other operations require authentication and appropriate permissions
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const targetUserId = body?.userId ?? session.userId
    if (targetUserId !== session.userId && !hasPermission(session.permissions, 'users:mfa_admin')) {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
    }

    switch (path) {
      case 'enroll': {
        const { secret, recoveryCodes } = await mfaService.enroll(targetUserId)
        return NextResponse.json({ success: true, data: { secret, recoveryCodes } })
      }

      case 'enable': {
        const { code } = body
        if (!code) {
          return NextResponse.json({ success: false, error: 'Verification code required to enable MFA' }, { status: 400 })
        }
        const valid = await mfaService.verify(targetUserId, code)
        if (!valid) {
          return NextResponse.json({ success: false, error: 'Invalid verification code' }, { status: 401 })
        }
        await mfaService.enable(targetUserId)
        return NextResponse.json({ success: true })
      }

      case 'disable': {
        await mfaService.disable(targetUserId)
        return NextResponse.json({ success: true })
      }

      case 'is-enabled': {
        const enabled = await mfaService.isEnabled(targetUserId)
        return NextResponse.json({ success: true, data: { enabled } })
      }

      default:
        return NextResponse.json({ success: false, error: 'Unknown MFA path' }, { status: 400 })
    }
  } catch (error: unknown) {
    return errorResponse(error instanceof ApiError ? error : new Error('MFA operation failed'))
  }
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const path = searchParams.get('path')
    const targetUserId = searchParams.get('userId') ?? session.userId

    if (targetUserId !== session.userId && !hasPermission(session.permissions, 'users:mfa_admin')) {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
    }

    switch (path) {
      case 'enroll': {
        const { secret, recoveryCodes } = await mfaService.enroll(targetUserId)
        return NextResponse.json({ success: true, data: { secret, recoveryCodes } })
      }

      case 'is-enabled': {
        const enabled = await mfaService.isEnabled(targetUserId)
        return NextResponse.json({ success: true, data: { enabled } })
      }

      default:
        return NextResponse.json({ success: false, error: 'Unknown MFA path' }, { status: 400 })
    }
  } catch (error: unknown) {
    return errorResponse(error instanceof ApiError ? error : new Error('MFA operation failed'))
  }
}
