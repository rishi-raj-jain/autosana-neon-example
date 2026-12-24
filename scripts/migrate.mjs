import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import pg from 'pg';

// Applies each file in migrations/ once, in filename order.
// Each applied file is recorded in schema_migrations.
const client = new pg.Client({
  connectionString: process.env.DATABASE_URL,
});
await client.connect();
try {
  await client.query(`CREATE TABLE IF NOT EXISTS schema_migrations (
    name text PRIMARY KEY,
    applied_at timestamptz NOT NULL DEFAULT now()
  )`);
  const files = (await readdir('migrations'))
    .filter((f) => f.endsWith('.sql'))
    .sort();
  for (const file of files) {
    const { rowCount } = await client.query(
      'SELECT 1 FROM schema_migrations WHERE name = $1',
      [file],
    );
    if (rowCount) {
      console.log(`skip ${file}`);
      continue;
    }
    const sql = await readFile(join('migrations', file), 'utf8');
    await client.query('BEGIN');
    try {
      await client.query(sql);
      await client.query(
        'INSERT INTO schema_migrations (name) VALUES ($1)',
        [file],
      );
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    }
    console.log(`applied ${file}`);
  }
} finally {
  await client.end();
}
