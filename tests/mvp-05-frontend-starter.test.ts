import { AddressInfo } from 'node:net';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { createApiServer } from '../src/api/create-server.js';
import { extractDocsFromTestSource } from '../src/docs/extract-test-docs.js';

/**
 * @doc-title MVP 5 — Minimal frontend for Plaid Link
 * @doc
 * Goal:
 * Put a tiny browser UI in front of the API so a human can click a button,
 * request a Link token, and launch Plaid Link.
 *
 * Notes:
 * - Keep the frontend framework-free.
 * - The root route should serve HTML, not JSON.
 * - A small browser script is enough for this step.
 * - The page should explain what to do before trying to open Link.
 *
 * Definition of done:
 * 1. `GET /` serves an HTML page.
 * 2. `GET /app.js` serves the frontend script.
 * 3. The HTML references the Plaid Link SDK and the local app script.
 */

describe('MVP 5 — frontend starter', () => {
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
    const server = createApiServer({
      linkTokenService: {
        create: vi.fn().mockResolvedValue({
          linkToken: 'link-sandbox-token',
          expiration: '2026-04-28T00:00:00Z',
        }),
      },
    });
    servers.push(server);

    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
    const address = server.address() as AddressInfo;

    return `http://127.0.0.1:${address.port}`;
  }

  it('serves an HTML app shell at the root route', async () => {
    const baseUrl = await startServer();
    const response = await fetch(`${baseUrl}/`);
    const html = await response.text();

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('text/html');
    expect(html).toContain('<title>Plaid Personal App</title>');
    expect(html).toContain('Connect bank');
  });

  it('serves the browser script used by the app shell', async () => {
    const baseUrl = await startServer();
    const response = await fetch(`${baseUrl}/app.js`);
    const script = await response.text();

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('application/javascript');
    expect(script).toContain('fetch(');
    expect(script).toContain('/api/link-token');
  });

  it('includes the Plaid Link SDK and local app script in the HTML shell', async () => {
    const baseUrl = await startServer();
    const response = await fetch(`${baseUrl}/`);
    const html = await response.text();

    expect(html).toContain('https://cdn.plaid.com/link/v2/stable/link-initialize.js');
    expect(html).toContain('/app.js');
  });

  it('lets docs be extracted from the frontend starter notes', async () => {
    const sourcePath = path.join(process.cwd(), 'tests', 'mvp-05-frontend-starter.test.ts');
    const source = await readFile(sourcePath, 'utf8');
    const docs = extractDocsFromTestSource(source, 'tests/mvp-05-frontend-starter.test.ts');

    expect(docs).toHaveLength(1);
    expect(docs[0]?.title).toBe('MVP 5 — Minimal frontend for Plaid Link');
  });
});
