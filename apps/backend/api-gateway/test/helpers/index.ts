import crypto from 'crypto';
import { execSync } from 'child_process';

const DEFAULT_USER_ID = '00000000-0000-0000-0000-000000000001';
const SECRET = process.env.JWT_ACCESS_SECRET || 'local-test-secret';
const BASE_URL = process.env.BASE_URL || 'http://localhost:4000';

const OWNER_API_KEY = 'kvads_f1e62311-187c-4e60-910e-cf0d13a1aaf2';
const USER_API_KEY = 'kvads_1a5505db-9049-4883-bd13-6a6bdd2bbf47';

let cachedTestAccountId: string | null = null;

function base64urlEncode(buffer: Buffer): string {
  return buffer.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
}

function signAs(userId: string = DEFAULT_USER_ID): string {
  const now = Math.floor(Date.now() / 1000);
  const header = { alg: 'HS256', typ: 'JWT' };
  const payload = { sub: userId, account: userId, iat: now, exp: now + 3600 };

  const encodedHeader = base64urlEncode(Buffer.from(JSON.stringify(header)));
  const encodedPayload = base64urlEncode(Buffer.from(JSON.stringify(payload)));

  const signature = crypto
    .createHmac('sha256', SECRET)
    .update(`${encodedHeader}.${encodedPayload}`)
    .digest('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '');

  const token = `${encodedHeader}.${encodedPayload}.${signature}`;
  return `Bearer ${token}`;
}

function uniqueId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function uniqueUuid(): string {
  return crypto.randomUUID();
}

async function waitForStack(maxRetries: number = 30, delayMs: number = 2000): Promise<void> {
  for (let i = 0; i < maxRetries; i++) {
    try {
      const response = await fetch(`${BASE_URL}/`);
      if (response.ok) {
        return;
      }
    } catch {
      // continue polling
    }
    if (i < maxRetries - 1) {
      await new Promise(resolve => setTimeout(resolve, delayMs));
    }
  }
  throw new Error(`Stack unreachable at ${BASE_URL} after ${maxRetries} retries`);
}

async function resolveTestAccountId(): Promise<string> {
  if (cachedTestAccountId !== null) {
    return cachedTestAccountId;
  }

  const output = execSync(
    'gel --dsn "gel://edgedb:secret@localhost:5656/auth?tls_security=insecure" query "SELECT auth::Account { id } LIMIT 1"',
    { encoding: 'utf-8' }
  );

  const parsed = JSON.parse(output.trim());
  cachedTestAccountId = parsed.id as string;
  return cachedTestAccountId;
}

function apiKeyAuth(account: 'owner' | 'user' = 'owner'): string {
  return account === 'owner' ? OWNER_API_KEY : USER_API_KEY;
}

export { signAs, uniqueId, uniqueUuid, waitForStack, resolveTestAccountId, apiKeyAuth };