import { AddressInfo } from 'node:net';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { createApiServer } from '../src/api/create-server.js';
import { extractDocsFromTestSource } from '../src/docs/extract-test-docs.js';

/**
 * @doc-title MVP 4 — Tiny API starter for Plaid app
 * @doc
 * Goal:
 * Stand up the smallest possible HTTP API so the app can expose a health check
 * and a Link token endpoint.
 *
 * Notes:
 * - Keep the server tiny and dependency-light.
 * - The endpoint should accept JSON.
 * - The API layer should delegate Link token work to the Link token service.
 * - This step is about proving the app boundary, not building the full UI.
 *
 * Definition of done:
 * 1. `GET /health` returns a simple success payload.
 * 2. `POST /api/link-token` accepts JSON and returns a Link token payload.
 * 3. Invalid input returns a 400 instead of crashing.
 */

describe('MVP 4 — tiny API starter', () => {
  const servers: Array<ReturnType<typeof createApiServer>> = [];

  afterEach(async () => {
    await Promise.all(
      servers.map(
        (server) =>
          new Promise<void>((resolve, reject) => {
            server.close((error) => {
              if (error) reject(error);
              else resolve();
            });
          }),
      ),
    );
    servers.length = 0;
  });

  async function startServer() {
    const create = vi.fn().mockResolvedValue({
      linkToken: 'link-sandbox-token',
      expiration: '2026-04-28T00:00:00Z',
    });

    const server = createApiServer({
      linkTokenService: { create },
    });
    servers.push(server);

    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
    const address = server.address() as AddressInfo;

    return {
      create,
      baseUrl: `http://127.0.0.1:${address.port}`,
    };
  }

  it('serves a health endpoint', async () => {
    const { baseUrl } = await startServer();
    const response = await fetch(`${baseUrl}/health`);

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ ok: true });
  });

  it('creates a Link token through the API', async () => {
    const { baseUrl, create } = await startServer();
    const response = await fetch(`${baseUrl}/api/link-token`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        userId: 'user-123',
        clientName: 'Plaid Personal App',
      }),
    });

    expect(response.status).toBe(200);
    expect(create).toHaveBeenCalledWith({
      userId: 'user-123',
      clientName: 'Plaid Personal App',
    });
    await expect(response.json()).resolves.toEqual({
      linkToken: 'link-sandbox-token',
      expiration: '2026-04-28T00:00:00Z',
    });
  });

  it('rejects invalid Link token input with a 400', async () => {
    const { baseUrl, create } = await startServer();
    const response = await fetch(`${baseUrl}/api/link-token`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ clientName: 'Plaid Personal App' }),
    });

    expect(response.status).toBe(400);
    expect(create).not.toHaveBeenCalled();
    await expect(response.json()).resolves.toEqual({
      error: 'userId is required',
    });
  });

  it('lets docs be extracted from the API starter test notes', async () => {
    const sourcePath = path.join(process.cwd(), 'tests', 'mvp-04-api-starter.test.ts');
    const source = await readFile(sourcePath, 'utf8');
    const docs = extractDocsFromTestSource(source, 'tests/mvp-04-api-starter.test.ts');

    expect(docs).toHaveLength(1);
    expect(docs[0]?.title).toBe('MVP 4 — Tiny API starter for Plaid app');
  });
});
