/**
 * Dry-run inventory of existing seed/test data before real launch.
 *
 * Usage:
 *   node scripts/cleanup-test-data.mjs            # dry-run (read-only)
 *   node scripts/cleanup-test-data.mjs --help     # show checklist
 *
 * This script intentionally performs NO deletes. Audit logs are append-only
 * (AUD-03), and any production wipe should be run manually after taking a
 * verified pg_dump backup.
 */
import 'dotenv/config'
import pg from 'pg'

const args = process.argv.slice(2)
if (args.includes('--help')) {
  console.log(`
An Nahda Academy — Pre-launch test data inventory (DRY RUN ONLY)

Checklist before clearing test data:
  1. Take a pg_dump backup and verify restore in a scratch database.
  2. Stop background worker so scheduled jobs do not run mid-cleanup.
  3. Run this dry-run script to inspect counts per table.
  4. Review which admin account(s) should be preserved.
  5. Clear test rows in FK order:
     payments / refunds -> billing_periods -> enrollments ->
     recorded_classes / homeworks -> batch_teachers -> batches ->
     courses -> students -> non-admin users (keeping real admins).
  6. Reset student_id_sequence.current = 0 if you want ANA-0001 to start fresh.
  7. Keep audit_logs or archive them off-database (append-only rule AUD-03).
`)
  process.exit(0)
}

const connectionString = process.env.DATABASE_URL
if (!connectionString) {
  console.error('DATABASE_URL is not set.')
  process.exit(1)
}

const pool = new pg.Pool({ connectionString })
const tables = [
  'users',
  'user_roles',
  'students',
  'courses',
  'batches',
  'batch_teachers',
  'enrollments',
  'billing_periods',
  'payments',
  'refunds',
  'audit_logs',
  'homeworks',
  'recorded_classes',
  'academy_settings',
]

try {
  console.log('=== DRY RUN — NO DATA WILL BE MODIFIED ===\n')
  for (const table of tables) {
    const res = await pool.query(`SELECT COUNT(*)::int AS count FROM "${table}"`)
    console.log(`${table.padEnd(20)} ${res.rows[0].count}`)
  }

  const admins = await pool.query(`
    SELECT u.email, u.is_email_verified, u.created_at
    FROM users u
    JOIN user_roles r ON r.user_id = u.id
    WHERE r.role = 'admin'
    ORDER BY u.created_at ASC
  `)
  console.log('\nAdmin accounts:')
  for (const row of admins.rows) {
    console.log(
      `  - ${row.email} (verified=${row.is_email_verified}, created=${row.created_at.toISOString()})`,
    )
  }

  const seq = await pool.query(
    'SELECT current FROM student_id_sequence WHERE id = 1',
  )
  console.log(`\nstudent_id_sequence.current = ${seq.rows[0]?.current ?? 'missing'}`)
  console.log('\nDry run complete. Run with --help for the manual cleanup checklist.')
} finally {
  await pool.end()
}
