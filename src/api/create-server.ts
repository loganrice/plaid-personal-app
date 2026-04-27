import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import { z } from 'zod';
import type { LinkTokenResult } from '../plaid/link-token-service.js';
import { appHtml } from '../frontend/app-html.js';
import { appJs } from '../frontend/app-js.js';

const linkTokenRequestSchema = z.object({
  userId: z.string().optional(),
  clientName: z.string().optional(),
});

type LinkTokenService = {
  create(input: { userId: string; clientName: string }): Promise<LinkTokenResult>;
};

async function readJson(request: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];

  for await (const chunk of request) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }

  const body = Buffer.concat(chunks).toString('utf8');
  return body ? JSON.parse(body) : {};
}

function json(response: ServerResponse, statusCode: number, payload: unknown) {
  response.writeHead(statusCode, { 'content-type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(payload));
}

function text(response: ServerResponse, statusCode: number, contentType: string, body: string) {
  response.writeHead(statusCode, { 'content-type': contentType });
  response.end(body);
}

export function createApiServer({
  linkTokenService,
}: {
  linkTokenService: LinkTokenService;
}): Server {
  return createServer(async (request, response) => {
    try {
      if (request.method === 'GET' && request.url === '/') {
        return text(response, 200, 'text/html; charset=utf-8', appHtml);
      }

      if (request.method === 'GET' && request.url === '/app.js') {
        return text(response, 200, 'application/javascript; charset=utf-8', appJs);
      }

      if (request.method === 'GET' && request.url === '/health') {
        return json(response, 200, { ok: true });
      }

      if (request.method === 'POST' && request.url === '/api/link-token') {
        const body = await readJson(request);
        const parsed = linkTokenRequestSchema.safeParse(body);

        if (!parsed.success) {
          const firstIssue = parsed.error.issues[0]?.message ?? 'Invalid request';
          return json(response, 400, { error: firstIssue });
        }

        if (!parsed.data.userId?.trim()) {
          return json(response, 400, { error: 'userId is required' });
        }

        if (!parsed.data.clientName?.trim()) {
          return json(response, 400, { error: 'clientName is required' });
        }

        const result = await linkTokenService.create({
          userId: parsed.data.userId,
          clientName: parsed.data.clientName,
        });
        return json(response, 200, result);
      }

      return json(response, 404, { error: 'Not found' });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Internal server error';
      return json(response, 500, { error: message });
    }
  });
}
