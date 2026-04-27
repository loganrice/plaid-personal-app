import { z } from 'zod';

export const plaidEnvironmentSchema = z.enum(['sandbox', 'development', 'production']);

export const plaidConfigSchema = z.object({
  clientId: z.string().min(1, 'PLAID_CLIENT_ID is required'),
  secret: z.string().min(1, 'PLAID_SECRET is required'),
  environment: plaidEnvironmentSchema,
  products: z.array(z.string().min(1)).min(1, 'At least one Plaid product is required'),
  countryCodes: z.array(z.string().min(2)).min(1, 'At least one country code is required'),
});

export type PlaidConfig = z.infer<typeof plaidConfigSchema>;

function csv(value: string | undefined, fallback: string[]): string[] {
  if (!value) return fallback;
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export function loadPlaidConfig(env: NodeJS.ProcessEnv = process.env): PlaidConfig {
  const missing: string[] = [];

  if (!env.PLAID_CLIENT_ID) missing.push('PLAID_CLIENT_ID is required');
  if (!env.PLAID_SECRET) missing.push('PLAID_SECRET is required');
  if (!env.PLAID_ENV) missing.push('PLAID_ENV is required');

  if (missing.length > 0) {
    throw new Error(`Invalid Plaid configuration: ${missing.join('; ')}`);
  }

  const result = plaidConfigSchema.safeParse({
    clientId: env.PLAID_CLIENT_ID,
    secret: env.PLAID_SECRET,
    environment: env.PLAID_ENV,
    products: csv(env.PLAID_PRODUCTS, ['transactions', 'accounts']),
    countryCodes: csv(env.PLAID_COUNTRY_CODES, ['US']),
  });

  if (!result.success) {
    const message = result.error.issues.map((issue) => issue.message).join('; ');
    throw new Error(`Invalid Plaid configuration: ${message}`);
  }

  return result.data;
}

function mask(value: string): string {
  if (value.length <= 4) return '*'.repeat(value.length);
  return `${value.slice(0, 2)}***${value.slice(-2)}`;
}

export function toSafePlaidSummary(config: PlaidConfig) {
  return {
    environment: config.environment,
    products: config.products,
    countryCodes: config.countryCodes,
    clientIdMasked: mask(config.clientId),
    secretMasked: mask(config.secret),
  };
}
