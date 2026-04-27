import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadPlaidConfigFromFile } from '../src/config/load-from-dotenv.js';
import { toSafePlaidSummary } from '../src/config/plaid-env.js';

describe('local Plaid config', () => {
  it('loads the local .env file and returns a masked summary', async () => {
    const envPath = path.join(process.cwd(), '.env');
    const config = await loadPlaidConfigFromFile(envPath);
    const safeSummary = toSafePlaidSummary(config);

    expect(safeSummary.environment).toBeTypeOf('string');
    expect(safeSummary.products.length).toBeGreaterThan(0);
    expect(safeSummary.countryCodes.length).toBeGreaterThan(0);
    expect(safeSummary.clientIdMasked).toContain('***');
    expect(safeSummary.secretMasked).toContain('***');
    expect(safeSummary.clientIdMasked).not.toContain(config.clientId);
    expect(safeSummary.secretMasked).not.toContain(config.secret);
  });
});
