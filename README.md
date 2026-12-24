# autosana-neon-example

A small orders app that runs as a Neon Function, with a migration, seed data, and a GitHub Actions workflow. Each pull request gets its own Neon branch, a preview function on that branch, and Autosana flows that run against the preview.

## What is in the repo

- `functions/orders.mjs` is the Hono app. The function gets `DATABASE_URL` for the branch it is deployed to.
- `migrations/` holds the schema changes. `scripts/migrate.mjs` applies each file once.
- `seed/orders.sql` holds the seed rows. `scripts/seed.mjs` runs it and does nothing new when it runs again.
- `.github/workflows/preview.yml` creates the branch, applies migrations and seed data, deploys the function, and runs Autosana.
- `.autosana/` holds the flows that Autosana runs against each preview.

## Set up

Create the Actions secret `NEON_API_KEY` and the Actions variable `NEON_PROJECT_ID`. Create the secret `AUTOSANA_KEY` with an Autosana API key. Install the Autosana GitHub App on the repository.

## Run locally

```bash
npm install
PORT=3000 npm run serve
```

The local server reads `DATABASE_URL` from the environment, so export a connection string for a Neon branch before you start it.
