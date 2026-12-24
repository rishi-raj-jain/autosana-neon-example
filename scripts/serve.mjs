import { serve } from '@hono/node-server';
import app from '../functions/orders.mjs';

// Runs the same Hono app on a local port, for checks before a Neon Function deploy.
const port = Number(process.env.PORT ?? 3000);
serve({ fetch: app.fetch, port }, (info) => {
  console.log(`listening on http://localhost:${info.port}`);
});
