import { logger } from './observability'
import { exec } from 'node:child_process'
import { promisify } from 'node:util'
import * as fs from 'node:fs/promises'
import * as path from 'node:path'

const execAsync = promisify(exec)

/**
 * Enterprise Database Backup & Restore Utility.
 * Uses `pg_dump` and `psql` to create compressed, timestamped backups
 * of the PostgreSQL database and safely restore them during disaster recovery.
 */
export class DatabaseBackupService {
  private readonly backupDir = path.join(process.cwd(), 'backups')

  async createBackup(): Promise<{ success: boolean; filePath?: string; error?: string }> {
    try {
      await fs.mkdir(this.backupDir, { recursive: true })
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
      const fileName = `cr-sports-backup-${timestamp}.sql`
      const filePath = path.join(this.backupDir, fileName)

      const databaseUrl = process.env.DATABASE_URL
      if (!databaseUrl) {
        throw new Error('DATABASE_URL is not configured')
      }

      // Use pg_dump to export the database
      const command = `pg_dump "${databaseUrl}" -F c -f "${filePath}"`
      logger.info({ filePath }, 'Starting database backup')
      await execAsync(command)

      logger.info({ filePath }, 'Database backup completed successfully')
      return { success: true, filePath }
    } catch (error: unknown) {
      const errMessage = error instanceof Error ? error.message : String(error)
      logger.error({ error: errMessage }, 'Database backup failed')
      return { success: false, error: errMessage }
    }
  }

  async restoreBackup(filePath: string): Promise<{ success: boolean; error?: string }> {
    try {
      const databaseUrl = process.env.DATABASE_URL
      if (!databaseUrl) {
        throw new Error('DATABASE_URL is not configured')
      }

      // Verify file exists
      await fs.access(filePath)

      logger.warn({ filePath }, 'STARTING DATABASE RESTORE — This will overwrite existing data!')
      const command = `pg_restore --clean --if-exists -d "${databaseUrl}" "${filePath}"`
      await execAsync(command)

      logger.info({ filePath }, 'Database restore completed successfully')
      return { success: true }
    } catch (error: unknown) {
      const errMessage = error instanceof Error ? error.message : String(error)
      logger.error({ error: errMessage }, 'Database restore failed')
      return { success: false, error: errMessage }
    }
  }
}

export const databaseBackupService = new DatabaseBackupService()
