import { loadConfig } from './config.js';
import { EncryptedSessionStore } from './store.js';
import { SwiggyOAuthProvider } from './oauthProvider.js';
import { SwiggyFoodClient } from './swiggyClient.js';
import { createApp } from './app.js';

const config = loadConfig();
const store = new EncryptedSessionStore({
  dataDir: config.dataDir,
  encryptionKey: config.tokenEncryptionKey,
});
const provider = new SwiggyOAuthProvider(store, config);
const swiggy = new SwiggyFoodClient(config, provider);
const app = createApp({ config, store, provider, swiggy });

const server = app.listen(config.port, config.host, () => {
  console.log(`Zestify Swiggy MCP backend listening on http://${config.host}:${config.port}`);
  console.log(`Swiggy MCP endpoint: ${config.mcpUrl}`);
  console.log(`OAuth redirect URI: ${config.redirectUri}`);
  console.log(`Connect: http://localhost:${config.port}/api/swiggy/connect`);
});

async function shutdown(signal) {
  console.log(`\n${signal} received, shutting down...`);
  await swiggy.disconnect();
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 5000).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
