import { NextRequest } from 'next/server'
import type { SessionPayload } from '../src/lib/auth-core'

const prismaMock = {
  user: { findUnique: jest.fn(), update: jest.fn() },
  $transaction: jest.fn(),
}

const getSessionMock = jest.fn<Promise<SessionPayload | null>, []>()

jest.mock('../src/lib/prisma', () => ({ prisma: prismaMock }))
jest.mock('../src/lib/auth', () => ({
  ...jest.requireActual('../src/lib/auth'),
  getSession: getSessionMock,
}))

import { POST as mfaPost, GET as mfaGet } from '../src/app/api/auth/mfa/route'

const operator: SessionPayload = {
  userId: 'user-1',
  email: 'operator@example.test',
  fullName: 'Test Operator',
  roles: ['OPERATOR'],
  permissions: ['account:mfa'],
}

const mfaAdmin: SessionPayload = {
  userId: 'admin-1',
  email: 'admin@example.test',
  fullName: 'Admin',
  roles: ['SUPER_ADMIN'],
  permissions: ['account:mfa', 'users:mfa_admin'],
}

function req(body?: object, query?: string): NextRequest {
  const url = `http://localhost/api/auth/mfa${query ?? ''}`
  return new NextRequest(url, {
    method: body ? 'POST' : 'GET',
    headers: body ? { 'content-type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  })
}

beforeEach(() => {
  jest.clearAllMocks()
  prismaMock.user.findUnique.mockResolvedValue({
    id: 'user-1',
    mfaSecret: 'JBSWY3DPEHPK3PXP',
    mfaEnabled: true,
    mfaRecoveryCodes: ['12345678'],
  })
  prismaMock.user.update.mockResolvedValue({})
})

describe('MFA API Route Authorization', () => {
  it('requires authentication for management operations', async () => {
    getSessionMock.mockResolvedValue(null)
    const response = await mfaPost(req({ path: 'enroll', userId: 'user-1' }))
    expect(response.status).toBe(401)
  })

  it('permits unauthenticated verification challenge during login', async () => {
    getSessionMock.mockResolvedValue(null)
    // verify checks TOTP which will fail with a random code, but status should be 401 (Invalid MFA code) not 401 Unauthorized session
    const response = await mfaPost(req({ path: 'verify', userId: 'user-1', code: '000000' }))
    const data = await response.json()
    expect(response.status).toBe(401)
    expect(data.error).toBe('Invalid MFA code')
  })

  it('prevents users from modifying another user without admin permission', async () => {
    getSessionMock.mockResolvedValue(operator)
    const response = await mfaPost(req({ path: 'disable', userId: 'user-2' }))
    expect(response.status).toBe(403)
  })

  it('allows mfa admins to modify another user', async () => {
    getSessionMock.mockResolvedValue(mfaAdmin)
    const response = await mfaPost(req({ path: 'disable', userId: 'user-2' }))
    expect(response.status).toBe(200)
  })
})
