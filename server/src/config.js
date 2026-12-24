import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const SERVER_ROOT = path.resolve(__dirname, '..');

dotenv.config({ path: path.join(SERVER_ROOT, '.env'), quiet: true });

function required(name) {
  const value = process.env[name];
  if (!value || !value.trim()) {
    throw new Error(`Missing required environment variable ${name}. See server/.env.example.`);
  }
  return value.trim();
}

function parseUrl(name, value) {
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`${name} must be a valid URL, got: ${value}`);
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error(`${name} must use http or https`);
  }
  return url;
}

export function loadConfig() {
  const key = required('TOKEN_ENCRYPTION_KEY');
  const keyBuffer = Buffer.from(key, 'hex');
  if (keyBuffer.length !== 32 || !/^[0-9a-fA-F]{64}$/.test(key)) {
    throw new Error('TOKEN_ENCRYPTION_KEY must be exactly 64 hex characters (32 bytes).');
  }

  const port = Number(process.env.PORT || 3001);
  if (!Number.isInteger(port) || port <= 0 || port > 65535) {
    throw new Error('PORT must be a valid TCP port.');
  }

  const mcpUrl = parseUrl('SWIGGY_MCP_URL', (process.env.SWIGGY_MCP_URL || 'https://mcp.swiggy.com/food').trim());
  const redirectUri = parseUrl(
    'SWIGGY_REDIRECT_URI',
    (process.env.SWIGGY_REDIRECT_URI || `http://localhost:${port}/oauth/callback`).trim(),
  );
  const frontendOrigin = parseUrl('FRONTEND_ORIGIN', (process.env.FRONTEND_ORIGIN || 'http://localhost:5173').trim());

  const nodeEnv = process.env.NODE_ENV || 'development';
  if (nodeEnv === 'production' && redirectUri.protocol !== 'https:') {
    throw new Error('SWIGGY_REDIRECT_URI must be HTTPS when NODE_ENV=production.');
  }

  return {
    host: process.env.HOST || '127.0.0.1',
    port,
    nodeEnv,
    mcpUrl: mcpUrl.toString().replace(/\/$/, ''),
    redirectUri: redirectUri.toString(),
    frontendOrigin: frontendOrigin.origin,
    tokenEncryptionKey: keyBuffer,
    dataDir: process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(SERVER_ROOT, '.data'),
  };
}
