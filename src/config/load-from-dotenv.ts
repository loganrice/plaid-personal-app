import { readFile } from 'node:fs/promises';
import { parse } from 'dotenv';
import { loadPlaidConfig, type PlaidConfig } from './plaid-env.js';

export async function loadPlaidConfigFromFile(filePath: string): Promise<PlaidConfig> {
  const source = await readFile(filePath, 'utf8');
  const env = parse(source);
  return loadPlaidConfig(env);
}
