# Plaid Personal App

TDD-first Plaid app scaffold.

## Current focus

MVP 1: create the Plaid app bootstrap and validate local credentials.
MVP 2: load `.env` locally and build a Plaid SDK client without making network calls.

## Commands

```bash
npm run dev
npm test
npm run test:local-config
npm run docs:tests
```

## Environment

Copy `.env.example` to `.env` and fill in your real Plaid values when ready.

`.env` is ignored by git.

Run `npm run test:local-config` to verify your real local config loads correctly without printing raw secrets.

The current test suite is structured so configuration/bootstrap behavior can be proven before any Plaid API requests are made.

## Tiny API starter

Start the API with:

```bash
npm run dev
```

Endpoints:

- `GET /health`
- `POST /api/link-token`

Example request:

```json
{
  "userId": "user-123",
  "clientName": "Plaid Personal App"
}
```

## Documentation approach

The tests contain embedded `@doc-title` and `@doc` notes.
A small generator turns those notes into `docs/test-notes.md` so the tests double as living setup docs.
