import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { mfaService } from '@/lib/mfa'
import { mfaAttemptKey, mfaLoginRateLimiter } from '@/lib/mfa'
import { ApiError, errorResponse } from '@/lib/api'

const verifySchema = z.object({
  code: z.string().min(1).max(6),
}).strict()

const enableSchema = z.object({
  code: z.string().min(1).max(6),
}).strict()

const disableSchema = z.object({}).strict()

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json()
    const path = body?.path

    switch (path) {
      case 'enroll': {
        const { userId } = body
        if (!userId) {
          return NextResponse.json(
            { success: false, error: 'userId is required' },
            { status: 400 }
          )
        }
        const { secret, recoveryCodes } = await mfaService.enroll(userId)
        return NextResponse.json({
          success: true,
          data: {
            secret,
            recoveryCodes,
            // NOTE: recoveryCodes should be shown to the user ONCE only.
            // Store them securely (e.g., in a password manager or printed).
          },
        })
      }

      case 'verify': {
        const { userId, code } = body
        if (!userId || !code) {
          return NextResponse.json(
            { success: false, error: 'userId and code are required' },
            { status: 400 }
          )
        }
        const valid = await mfaService.verify(userId, code)
        if (!valid) {
          mfaLoginRateLimiter.fail(mfaAttemptKey(body?.email ?? ''))
          return NextResponse.json(
            { success: false, error: 'Invalid MFA code' },
            { status: 401 }
          )
        }
        return NextResponse.json({ success: true })
      }

      case 'enable': {
        const { userId } = body
        if (!userId) {
          return NextResponse.json(
            { success: false, error: 'userId is required' },
            { status: 400 }
          )
        }
        await mfaService.enable(userId)
        return NextResponse.json({ success: true })
      }

      case 'disable': {
        const { userId } = body
        if (!userId) {
          return NextResponse.json(
            { success: false, error: 'userId is required' },
            { status: 400 }
          )
        }
        await mfaService.disable(userId)
        return NextResponse.json({ success: true })
      }

      case 'is-enabled': {
        const { userId } = body
        if (!userId) {
          return NextResponse.json(
            { success: false, error: 'userId is required' },
            { status: 400 }
          )
        }
        const enabled = await mfaService.isEnabled(userId)
        return NextResponse.json({ success: true, data: { enabled } })
      }

      default:
        return NextResponse.json(
          { success: false, error: 'Unknown MFA path' },
          { status: 400 }
        )
    }
  } catch (error: unknown) {
    return errorResponse(error instanceof ApiError ? error : new Error('MFA operation failed'))
  }
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url)
    const path = searchParams.get('path')
    const userId = searchParams.get('userId')

    switch (path) {
      case 'enroll':
        if (!userId) {
          return NextResponse.json(
            { success: false, error: 'userId is required' },
            { status: 400 }
          )
        }
        const { secret, recoveryCodes } = await mfaService.enroll(userId)
        return NextResponse.json({
          success: true,
          data: { secret, recoveryCodes },
        })

      case 'verify':
        return NextResponse.json(
          { success: false, error: 'POST required for verify' },
          { status: 405 }
        )

      case 'enable':
        if (!userId) {
          return NextResponse.json(
            { success: false, error: 'userId is required' },
            { status: 400 }
          )
        }
        await mfaService.enable(userId)
        return NextResponse.json({ success: true })

      case 'disable':
        if (!userId) {
          return NextResponse.json(
            { success: false, error: 'userId is required' },
            { status: 400 }
          )
        }
        await mfaService.disable(userId)
        return NextResponse.json({ success: true })

      case 'is-enabled':
        if (!userId) {
          return NextResponse.json(
            { success: false, error: 'userId is required' },
            { status: 400 }
          )
        }
        const enabled = await mfaService.isEnabled(userId)
        return NextResponse.json({ success: true, data: { enabled } })

      default:
        return NextResponse.json(
          { success: false, error: 'Unknown MFA path' },
          { status: 400 }
        )
    }
  } catch (error: unknown) {
    return errorResponse(error instanceof ApiError ? error : new Error('MFA operation failed'))
  }
}
