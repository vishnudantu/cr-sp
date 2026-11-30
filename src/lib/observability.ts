import pino from 'pino'

/**
 * Enterprise observability and structured logging module (Pino-based).
 * In production, logs are formatted as JSON and ingested into OpenTelemetry collectors,
 * Datadog, or CloudWatch. In development, pino-pretty formats them for readability.
 */
const isProduction = process.env.NODE_ENV === 'production'

export const logger = pino({
  level: process.env.LOG_LEVEL ?? (isProduction ? 'info' : 'debug'),
  timestamp: pino.stdTimeFunctions.isoTime,
  formatters: {
    level(label) {
      return { level: label }
    },
  },
  ...(isProduction
    ? {}
    : {
        transport: {
          target: 'pino-pretty',
          options: {
            colorize: true,
            translateTime: 'SYS:standard',
            ignore: 'pid,hostname',
          },
        },
      }),
})

export interface RequestMetricContext {
  method: string
  path: string
  userId?: string
  orgId?: string
  durationMs: number
  statusCode: number
}

export function logRequestMetric(context: RequestMetricContext): void {
  logger.info(context, `HTTP ${context.method} ${context.path} completed in ${context.durationMs}ms with status ${context.statusCode}`)
}

export function logSecurityEvent(event: string, details: Record<string, unknown>): void {
  logger.warn({ securityEvent: event, ...details }, `SECURITY ALERT: ${event}`)
}
