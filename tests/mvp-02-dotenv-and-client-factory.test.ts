import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadPlaidConfigFromFile } from '../src/config/load-from-dotenv.js';
import { createPlaidClient, resolvePlaidBasePath } from '../src/plaid/create-client.js';
import { extractDocsFromTestSource } from '../src/docs/extract-test-docs.js';

/**
 * @doc-title MVP 2 — Load local env and build a Plaid client
 * @doc
 * Goal:
 * Move from raw configuration helpers to a real local-development bootstrap.
 * This means the app should be able to read a `.env` file and turn the parsed
 * values into a Plaid SDK client instance.
 *
 * Notes:
 * - We still do not call Plaid over the network in this step.
 * - The factory only needs to prove that the SDK is configured correctly.
 * - This is the TDD seam that will let us add a Link token endpoint next.
 *
 * Definition of done:
 * 1. A local `.env` file can be loaded into a validated Plaid config.
 * 2. The SDK client uses the expected Plaid base URL for the chosen env.
 * 3. The client carries the correct auth headers without exposing them in logs.
 */
describe('MVP 2 — dotenv loading and Plaid client factory', () => {
  it('loads and validates Plaid config from a local .env file', async () => {
    const tempDir = await mkdtemp(path.join(os.tmpdir(), 'plaid-env-'));
    const envPath = path.join(tempDir, '.env');

    await writeFile(
      envPath,
      [
        'PLAID_CLIENT_ID=client-id-1234',
        'PLAID_SECRET=secret-5678',
        'PLAID_ENV=sandbox',
        'PLAID_PRODUCTS=transactions,accounts',
        'PLAID_COUNTRY_CODES=US',
      ].join('\n'),
      'utf8',
    );

    await expect(loadPlaidConfigFromFile(envPath)).resolves.toEqual({
      clientId: 'client-id-1234',
      secret: 'secret-5678',
      environment: 'sandbox',
      products: ['transactions', 'accounts'],
      countryCodes: ['US'],
    });

    await rm(tempDir, { recursive: true, force: true });
  });

  it('maps supported Plaid environments to concrete base URLs', () => {
    expect(resolvePlaidBasePath('sandbox')).toBe('https://sandbox.plaid.com');
    expect(resolvePlaidBasePath('development')).toBe('https://development.plaid.com');
    expect(resolvePlaidBasePath('production')).toBe('https://production.plaid.com');
  });

  it('creates a Plaid SDK client with the expected base URL and auth headers', () => {
    const client = createPlaidClient({
      clientId: 'client-id-1234',
      secret: 'secret-5678',
      environment: 'sandbox',
      products: ['transactions', 'accounts'],
      countryCodes: ['US'],
    });

    expect(client.configuration.basePath).toBe('https://sandbox.plaid.com');
    expect(client.configuration.baseOptions.headers).toMatchObject({
      'PLAID-CLIENT-ID': 'client-id-1234',
      'PLAID-SECRET': 'secret-5678',
    });
  });

  it('lets docs be extracted from this test file too', async () => {
    const sourcePath = path.join(process.cwd(), 'tests', 'mvp-02-dotenv-and-client-factory.test.ts');
    const source = await readFile(sourcePath, 'utf8');
    const docs = extractDocsFromTestSource(source, 'tests/mvp-02-dotenv-and-client-factory.test.ts');

    expect(docs).toHaveLength(1);
    expect(docs[0]?.title).toBe('MVP 2 — Load local env and build a Plaid client');
  });
});
