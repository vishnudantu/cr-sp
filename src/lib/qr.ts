import QRCode from 'qrcode'

// ---------------------------------------------------------------------------
// Ticket QR payload
// ---------------------------------------------------------------------------

export interface TicketQrPayload {
  /** Serial number printed on the ticket. */
  serial: string
  /** Match the serial belongs to. */
  matchId: string
  /** Ticket category id, for reporting. */
  categoryId: string
  /** Issuance record id, when the serial has been issued. */
  issuanceId?: string
}

/**
 * Builds the compact string encoded into the QR image.
 *
 * Format: `CRS1:<serial>:<matchId>:<categoryId>[:<issuanceId>]`
 * The `CRS1` prefix lets the scanner reject payloads from other systems
 * instead of treating arbitrary text as a ticket.
 */
export function buildQrPayload(payload: TicketQrPayload): string {
  const parts = ['CRS1', payload.serial, payload.matchId, payload.categoryId]
  if (payload.issuanceId) parts.push(payload.issuanceId)
  return parts.join(':')
}

export type ParsedQrPayload =
  | { ok: true; payload: TicketQrPayload }
  | { ok: false; reason: 'MALFORMED' | 'UNSUPPORTED_VERSION' }

/** Parses a scanned QR string back into its parts. */
export function parseQrPayload(raw: string): ParsedQrPayload {
  const trimmed = raw.trim()
  if (!trimmed) return { ok: false, reason: 'MALFORMED' }
  const parts = trimmed.split(':')
  if (parts.length < 4) return { ok: false, reason: 'MALFORMED' }
  const [version, serial, matchId, categoryId, issuanceId] = parts
  if (version !== 'CRS1') return { ok: false, reason: 'UNSUPPORTED_VERSION' }
  if (!serial || !matchId || !categoryId) return { ok: false, reason: 'MALFORMED' }
  return {
    ok: true,
    payload: { serial, matchId, categoryId, ...(issuanceId ? { issuanceId } : {}) },
  }
}

// ---------------------------------------------------------------------------
// Rendering
// ---------------------------------------------------------------------------

/** Renders a QR code as a PNG data URL, suitable for an <img src>. */
export async function qrToDataUrl(payload: string): Promise<string> {
  return QRCode.toDataURL(payload, {
    errorCorrectionLevel: 'M',
    margin: 2,
    width: 512,
    color: { dark: '#000000', light: '#ffffff' },
  })
}

/** Renders a QR code as an SVG string, for print/PDF pipelines. */
export async function qrToSvg(payload: string): Promise<string> {
  return QRCode.toString(payload, { type: 'svg', errorCorrectionLevel: 'M', margin: 2, width: 512 })
}