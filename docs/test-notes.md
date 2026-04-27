# Test-Driven Notes

## MVP 1 — Create Plaid app and get keys

Goal:
Stand up the smallest possible Plaid app bootstrap so the project can safely
move from "idea" to "real credentials wired into local development".

Notes:
- We only care about configuration loading in MVP 1.
- Real bank linking is explicitly out of scope here.
- Test names should read like setup instructions.
- These notes are intentionally written inside the test file so they can later
  be turned into documentation automatically.

Definition of done:
1. The app can load Plaid credentials from environment variables.
2. Invalid or missing variables fail with clear messages.
3. Logging uses a masked/safe summary instead of raw secrets.

_Source: tests/mvp-01-plaid-app-setup.test.ts_

## MVP 2 — Load local env and build a Plaid client

Goal:
Move from raw configuration helpers to a real local-development bootstrap.
This means the app should be able to read a `.env` file and turn the parsed
values into a Plaid SDK client instance.

Notes:
- We still do not call Plaid over the network in this step.
- The factory only needs to prove that the SDK is configured correctly.
- This is the TDD seam that will let us add a Link token endpoint next.

Definition of done:
1. A local `.env` file can be loaded into a validated Plaid config.
2. The SDK client uses the expected Plaid base URL for the chosen env.
3. The client carries the correct auth headers without exposing them in logs.

_Source: tests/mvp-02-dotenv-and-client-factory.test.ts_

## MVP 3 — Create a Link token for one user

Goal:
Add the first real Plaid app behavior: creating a Link token that the UI can
later use to launch Plaid Link.

Notes:
- We still stay inside TDD and avoid broad app scaffolding.
- The service should accept a user id and client name.
- The request should be built from validated config, not hard-coded strings.
- The test should prove the exact shape of the Plaid request payload.

Definition of done:
1. The service calls `linkTokenCreate` with the expected request body.
2. Products and country codes come from config.
3. The service returns the token and expiration in a clean app-facing shape.

_Source: tests/mvp-03-link-token.test.ts_

## MVP 4 — Tiny API starter for Plaid app

Goal:
Stand up the smallest possible HTTP API so the app can expose a health check
and a Link token endpoint.

Notes:
- Keep the server tiny and dependency-light.
- The endpoint should accept JSON.
- The API layer should delegate Link token work to the Link token service.
- This step is about proving the app boundary, not building the full UI.

Definition of done:
1. `GET /health` returns a simple success payload.
2. `POST /api/link-token` accepts JSON and returns a Link token payload.
3. Invalid input returns a 400 instead of crashing.

_Source: tests/mvp-04-api-starter.test.ts_

## MVP 5 — Minimal frontend for Plaid Link

Goal:
Put a tiny browser UI in front of the API so a human can click a button,
request a Link token, and launch Plaid Link.

Notes:
- Keep the frontend framework-free.
- The root route should serve HTML, not JSON.
- A small browser script is enough for this step.
- The page should explain what to do before trying to open Link.

Definition of done:
1. `GET /` serves an HTML page.
2. `GET /app.js` serves the frontend script.
3. The HTML references the Plaid Link SDK and the local app script.

_Source: tests/mvp-05-frontend-starter.test.ts_