jest.mock('qrcode', () => ({
  __esModule: true,
  default: {
    toDataURL: jest.fn().mockResolvedValue('data:image/png;base64,AAAA'),
    toString: jest.fn().mockResolvedValue('<svg></svg>'),
  },
}))

import QRCode from 'qrcode'
import { buildQrPayload, parseQrPayload, qrToDataUrl, qrToSvg } from '@/lib/qr'

const mockedQrCode = QRCode as jest.Mocked<typeof QRCode>

describe('QR payload encoding/decoding', () => {
  it('encodes and decodes a full payload', () => {
    const payload = buildQrPayload({
      serial: 'S-12345',
      matchId: 'match-1',
      categoryId: 'cat-2',
      issuanceId: 'iss-9',
    })
    expect(payload).toBe('CRS1:S-12345:match-1:cat-2:iss-9')

    const parsed = parseQrPayload(payload)
    expect(parsed.ok).toBe(true)
    if (parsed.ok) {
      expect(parsed.payload).toEqual({
        serial: 'S-12345',
        matchId: 'match-1',
        categoryId: 'cat-2',
        issuanceId: 'iss-9',
      })
    }
  })

  it('encodes without issuanceId', () => {
    const payload = buildQrPayload({ serial: 'S-1', matchId: 'm', categoryId: 'c' })
    expect(payload).toBe('CRS1:S-1:m:c')
    const parsed = parseQrPayload(payload)
    expect(parsed.ok).toBe(true)
    if (parsed.ok) expect(parsed.payload.issuanceId).toBeUndefined()
  })

  it('trims surrounding whitespace', () => {
    const parsed = parseQrPayload('  CRS1:S-1:m:c  ')
    expect(parsed.ok).toBe(true)
    if (parsed.ok) expect(parsed.payload.serial).toBe('S-1')
  })

  it('rejects empty input as MALFORMED', () => {
    expect(parseQrPayload('')).toEqual({ ok: false, reason: 'MALFORMED' })
    expect(parseQrPayload('   ')).toEqual({ ok: false, reason: 'MALFORMED' })
  })

  it('rejects unsupported version', () => {
    expect(parseQrPayload('CRS2:S-1:m:c')).toEqual({ ok: false, reason: 'UNSUPPORTED_VERSION' })
  })

  it('rejects malformed short payload', () => {
    expect(parseQrPayload('CRS1:S-1:m')).toEqual({ ok: false, reason: 'MALFORMED' })
  })

  it('rejects missing fields', () => {
    expect(parseQrPayload('CRS1::m:c')).toEqual({ ok: false, reason: 'MALFORMED' })
    expect(parseQrPayload('CRS1:S-1::c')).toEqual({ ok: false, reason: 'MALFORMED' })
    expect(parseQrPayload('CRS1:S-1:m:')).toEqual({ ok: false, reason: 'MALFORMED' })
  })
})

describe('QR rendering', () => {
  beforeEach(() => jest.clearAllMocks())

  it('renders a PNG data URL', async () => {
    const result = await qrToDataUrl('CRS1:S-1:m:c')
    expect(result).toBe('data:image/png;base64,AAAA')
    expect(mockedQrCode.toDataURL).toHaveBeenCalledWith('CRS1:S-1:m:c', expect.objectContaining({
      errorCorrectionLevel: 'M', width: 512,
    }))
  })

  it('renders an SVG string', async () => {
    const result = await qrToSvg('CRS1:S-1:m:c')
    expect(result).toBe('<svg></svg>')
    expect(mockedQrCode.toString).toHaveBeenCalledWith('CRS1:S-1:m:c', expect.objectContaining({
      type: 'svg', errorCorrectionLevel: 'M', width: 512,
    }))
  })

  it('propagates rendering errors', async () => {
    (mockedQrCode.toDataURL as jest.Mock).mockRejectedValueOnce(new Error('render failed'))
    await expect(qrToDataUrl('bad')).rejects.toThrow('render failed')
  })
})
