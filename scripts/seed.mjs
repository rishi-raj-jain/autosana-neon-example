import { readFile } from 'node:fs/promises';
import pg from 'pg';

// Seed rows use fixed IDs, so running this again adds nothing.
const client = new pg.Client({
  connectionString: process.env.DATABASE_URL,
});
await client.connect();
try {
  await client.query(await readFile('seed/orders.sql', 'utf8'));
  const { rows } = await client.query(
    'SELECT count(*)::int AS orders FROM orders',
  );
  console.log(`orders in database: ${rows[0].orders}`);
} finally {
  await client.end();
}
