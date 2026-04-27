import path from 'node:path';
import { loadPlaidConfigFromFile } from './config/load-from-dotenv.js';
import { createPlaidClient } from './plaid/create-client.js';
import { createLinkTokenService } from './plaid/link-token-service.js';
import { createApiServer } from './api/create-server.js';

async function main() {
  const envPath = path.join(process.cwd(), '.env');
  const config = await loadPlaidConfigFromFile(envPath);
  const client = createPlaidClient(config);
  const linkTokenService = createLinkTokenService({ client, config });
  const server = createApiServer({ linkTokenService });
  const port = Number(process.env.PORT ?? 8787);

  server.listen(port, '0.0.0.0', () => {
    console.log(`Plaid API starter listening on http://0.0.0.0:${port}`);
  });
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
