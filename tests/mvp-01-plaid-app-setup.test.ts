import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadPlaidConfig, toSafePlaidSummary } from '../src/config/plaid-env.js';
import { extractDocsFromTestSource } from '../src/docs/extract-test-docs.js';

/**
 * @doc-title MVP 1 — Create Plaid app and get keys
 * @doc
 * Goal:
 * Stand up the smallest possible Plaid app bootstrap so the project can safely
 * move from "idea" to "real credentials wired into local development".
 *
 * Notes:
 * - We only care about configuration loading in MVP 1.
 * - Real bank linking is explicitly out of scope here.
 * - Test names should read like setup instructions.
 * - These notes are intentionally written inside the test file so they can later
 *   be turned into documentation automatically.
 *
 * Definition of done:
 * 1. The app can load Plaid credentials from environment variables.
 * 2. Invalid or missing variables fail with clear messages.
 * 3. Logging uses a masked/safe summary instead of raw secrets.
 */
describe('MVP 1 — Plaid app bootstrap', () => {
  it('loads the minimum Plaid configuration from environment variables', () => {
    const config = loadPlaidConfig({
      PLAID_CLIENT_ID: 'client-id-1234',
      PLAID_SECRET: 'secret-5678',
      PLAID_ENV: 'sandbox',
      PLAID_PRODUCTS: 'transactions,accounts',
      PLAID_COUNTRY_CODES: 'US',
    });

    expect(config).toEqual({
      clientId: 'client-id-1234',
      secret: 'secret-5678',
      environment: 'sandbox',
      products: ['transactions', 'accounts'],
      countryCodes: ['US'],
    });
  });

  it('fails fast with actionable errors when credentials are missing', () => {
    expect(() =>
      loadPlaidConfig({
        PLAID_ENV: 'sandbox',
      }),
    ).toThrow(/PLAID_CLIENT_ID is required/);
  });

  it('produces a safe summary that can be logged without leaking secrets', () => {
    const safeSummary = toSafePlaidSummary({
      clientId: 'client-id-1234',
      secret: 'secret-5678',
      environment: 'sandbox',
      products: ['transactions', 'accounts'],
      countryCodes: ['US'],
    });

    expect(safeSummary).toEqual({
      environment: 'sandbox',
      products: ['transactions', 'accounts'],
      countryCodes: ['US'],
      clientIdMasked: 'cl***34',
      secretMasked: 'se***78',
    });
  });

  it('lets documentation be extracted from the notes embedded in this test file', async () => {
    const sourcePath = path.join(process.cwd(), 'tests', 'mvp-01-plaid-app-setup.test.ts');
    const source = await readFile(sourcePath, 'utf8');
    const docs = extractDocsFromTestSource(source, 'tests/mvp-01-plaid-app-setup.test.ts');

    expect(docs).toHaveLength(1);
    expect(docs[0]?.title).toBe('MVP 1 — Create Plaid app and get keys');
    expect(docs[0]?.body).toContain('Definition of done:');
  });
});
