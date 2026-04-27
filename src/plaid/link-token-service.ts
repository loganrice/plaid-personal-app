import type { PlaidApi } from 'plaid';
import type { PlaidConfig } from '../config/plaid-env.js';

export type CreateLinkTokenInput = {
  userId: string;
  clientName: string;
  language?: string;
};

export type LinkTokenResult = {
  linkToken: string;
  expiration: string;
};

export function createLinkTokenService({
  client,
  config,
}: {
  client: PlaidApi;
  config: PlaidConfig;
}) {
  return {
    async create(input: CreateLinkTokenInput): Promise<LinkTokenResult> {
      const response = await client.linkTokenCreate({
        user: { client_user_id: input.userId },
        client_name: input.clientName,
        products: config.products,
        country_codes: config.countryCodes,
        language: input.language ?? 'en',
      });

      return {
        linkToken: response.data.link_token,
        expiration: response.data.expiration,
      };
    },
  };
}
