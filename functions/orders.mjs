import { Hono } from 'hono';
import { attachDatabasePool } from '@neon/functions';
import { Pool } from 'pg';

// The pool is created once at module scope so it is reused across requests.
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 5,
});
attachDatabasePool(pool);

const app = new Hono();

const escapeHtml = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

const formatUsd = (cents) => `$${(cents / 100).toFixed(2)}`;

app.get('/health', (c) =>
  c.json({ ok: true, branch: process.env.NEON_BRANCH ?? null }),
);

app.get('/api/orders', async (c) => {
  const { rows } = await pool.query(
    'SELECT id, customer_name, item, amount_cents FROM orders ORDER BY created_at, id',
  );
  return c.json(rows);
});

app.post('/orders', async (c) => {
  const form = await c.req.parseBody();
  const customerName = String(form.customer_name ?? '').trim();
  const item = String(form.item ?? '').trim();
  const amountCents = Math.round(Number(form.amount_usd ?? 0) * 100);
  if (
    !customerName ||
    !item ||
    !Number.isFinite(amountCents) ||
    amountCents < 0
  ) {
    return c.text(
      'Customer, item, and a non-negative amount are required.',
      400,
    );
  }
  await pool.query(
    'INSERT INTO orders (customer_name, item, amount_cents) VALUES ($1, $2, $3)',
    [customerName, item, amountCents],
  );
  return c.redirect('/', 303);
});

app.get('/', async (c) => {
  const { rows } = await pool.query(
    'SELECT id, customer_name, item, amount_cents FROM orders ORDER BY created_at, id',
  );
  const items = rows
    .map(
      (row) => `<tr data-order-id="${row.id}">
        <td>${escapeHtml(row.customer_name)}</td>
        <td>${escapeHtml(row.item)}</td>
        <td>${formatUsd(row.amount_cents)}</td>
      </tr>`,
    )
    .join('\n');
  return c.html(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Orders</title>
  </head>
  <body>
    <main>
      <h1>Orders</h1>
      <table id="orders">
        <thead>
          <tr><th>Customer</th><th>Item</th><th>Amount</th></tr>
        </thead>
        <tbody>
${items}
        </tbody>
      </table>

      <h2>Add an order</h2>
      <form id="add-order" method="post" action="/orders">
        <label>Customer <input name="customer_name" required /></label>
        <label>Item <input name="item" required /></label>
        <label>Amount (USD) <input name="amount_usd" type="number" step="0.01" min="0" required /></label>
        <button type="submit">Add order</button>
      </form>
    </main>
  </body>
</html>`);
});

export default app;
