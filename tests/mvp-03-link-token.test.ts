import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import type { PlaidApi } from 'plaid';
import type { PlaidConfig } from '../src/config/plaid-env.js';
import { createLinkTokenService } from '../src/plaid/link-token-service.js';
import { extractDocsFromTestSource } from '../src/docs/extract-test-docs.js';

/**
 * @doc-title MVP 3 — Create a Link token for one user
 * @doc
 * Goal:
 * Add the first real Plaid app behavior: creating a Link token that the UI can
 * later use to launch Plaid Link.
 *
 * Notes:
 * - We still stay inside TDD and avoid broad app scaffolding.
 * - The service should accept a user id and client name.
 * - The request should be built from validated config, not hard-coded strings.
 * - The test should prove the exact shape of the Plaid request payload.
 *
 * Definition of done:
 * 1. The service calls `linkTokenCreate` with the expected request body.
 * 2. Products and country codes come from config.
 * 3. The service returns the token and expiration in a clean app-facing shape.
 */
describe('MVP 3 — Link token service', () => {
  const config: PlaidConfig = {
    clientId: 'client-id-1234',
    secret: 'secret-5678',
    environment: 'sandbox',
    products: ['transactions', 'accounts'],
    countryCodes: ['US'],
  };

  it('creates a Plaid Link token using config-driven products and country codes', async () => {
    const linkTokenCreate = vi.fn().mockResolvedValue({
      data: {
        link_token: 'link-sandbox-token',
        expiration: '2026-04-28T00:00:00Z',
      },
    });

    const client = { linkTokenCreate } as unknown as PlaidApi;
    const service = createLinkTokenService({ client, config });

    const result = await service.create({
      userId: 'user-123',
      clientName: 'Plaid Personal App',
    });

    expect(linkTokenCreate).toHaveBeenCalledTimes(1);
    expect(linkTokenCreate).toHaveBeenCalledWith({
      user: { client_user_id: 'user-123' },
      client_name: 'Plaid Personal App',
      products: ['transactions', 'accounts'],
      country_codes: ['US'],
      language: 'en',
    });

    expect(result).toEqual({
      linkToken: 'link-sandbox-token',
      expiration: '2026-04-28T00:00:00Z',
    });
  });

  it('lets docs be extracted from the Link token test notes', async () => {
    const sourcePath = path.join(process.cwd(), 'tests', 'mvp-03-link-token.test.ts');
    const source = await readFile(sourcePath, 'utf8');
    const docs = extractDocsFromTestSource(source, 'tests/mvp-03-link-token.test.ts');

    expect(docs).toHaveLength(1);
    expect(docs[0]?.title).toBe('MVP 3 — Create a Link token for one user');
  });
});
