import { Configuration, PlaidApi, PlaidEnvironments } from 'plaid';
import type { PlaidConfig } from '../config/plaid-env.js';

export function resolvePlaidBasePath(environment: PlaidConfig['environment']): string {
  if (environment === 'development') {
    return 'https://development.plaid.com';
  }

  return PlaidEnvironments[environment];
}

export function createPlaidClient(config: PlaidConfig): PlaidApi {
  const configuration = new Configuration({
    basePath: resolvePlaidBasePath(config.environment),
    baseOptions: {
      headers: {
        'PLAID-CLIENT-ID': config.clientId,
        'PLAID-SECRET': config.secret,
      },
    },
  });

  return new PlaidApi(configuration);
}
