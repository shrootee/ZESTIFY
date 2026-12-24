import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport, StreamableHTTPError } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { auth, UnauthorizedError } from '@modelcontextprotocol/sdk/client/auth.js';
import { AuthRequiredError, ToolCallError, UpstreamHttpError } from './errors.js';
import { readToolData } from './toolResult.js';

const PROACTIVE_REFRESH_WINDOW_MS = 60_000;
const CLIENT_INFO = { name: 'zestify-swiggy-mcp-backend', version: '1.0.0' };

export class SwiggyFoodClient {
  constructor(config, provider) {
    this.config = config;
    this.provider = provider;
    this.connection = null;
    this.connecting = null;
  }

  getStatus() {
    const data = this.provider.store.read();
    const tokens = data.tokens;
    return {
      mcpUrl: this.config.mcpUrl,
      redirectUri: this.config.redirectUri,
      authenticated: Boolean(tokens?.access_token),
      tokenExpiresAt: tokens?.access_token ? data.tokenExpiresAt || null : null,
      hasRefreshToken: Boolean(tokens?.refresh_token),
      scope: tokens?.access_token ? tokens.scope || null : null,
      clientRegistered: Boolean(data.clientInformation?.client_id),
      authorizationPending: Boolean(data.authorizationUrl && data.state),
      mcpConnected: Boolean(this.connection),
    };
  }

  async connect() {
    if (this.connection) return this.connection;
    if (this.connecting) return this.connecting;

    this.connecting = this.#doConnect().finally(() => {
      this.connecting = null;
    });
    return this.connecting;
  }

  async #doConnect() {
    await this.#refreshIfExpiringSoon();

    const transport = new StreamableHTTPClientTransport(new URL(this.config.mcpUrl), {
      authProvider: this.provider,
    });
    const client = new Client(CLIENT_INFO);

    try {
      await client.connect(transport);
    } catch (error) {
      await transport.close().catch(() => {});
      if (error instanceof UnauthorizedError) {
        throw new AuthRequiredError(
          this.provider.getPendingAuthorizationUrl(),
          'Swiggy authorization is required. Visit /api/swiggy/connect to authenticate.',
        );
      }
      throw error;
    }

    this.connection = { client, transport };
    return this.connection;
  }

  async disconnect() {
    const connection = this.connection;
    this.connection = null;
    if (connection?.transport) {
      await connection.transport.close().catch(() => {});
    }
  }

  async #refreshIfExpiringSoon() {
    const data = this.provider.store.read();
    const tokens = data.tokens;
    if (!tokens?.access_token || !tokens?.refresh_token || !data.tokenExpiresAt) return;
    const expiresAtMs = Date.parse(data.tokenExpiresAt);
    if (!Number.isFinite(expiresAtMs)) return;
    if (expiresAtMs - Date.now() > PROACTIVE_REFRESH_WINDOW_MS) return;

    const result = await auth(this.provider, { serverUrl: new URL(this.config.mcpUrl) });
    if (result !== 'AUTHORIZED') {
      throw new AuthRequiredError(
        this.provider.getPendingAuthorizationUrl(),
        'Swiggy session expired. Visit /api/swiggy/connect to re-authenticate.',
      );
    }
  }

  async #withAuthRetry(operation) {
    let retriedAfterRefresh = false;

    for (;;) {
      try {
        return await operation();
      } catch (error) {
        if (error instanceof AuthRequiredError || error instanceof ToolCallError) throw error;

        const isUnauthorizedError = error instanceof UnauthorizedError;
        const httpStatus = error instanceof StreamableHTTPError ? error.code : undefined;
        const rpcCode = error && typeof error === 'object' ? error.code : undefined;
        const isAuthFailure = isUnauthorizedError || httpStatus === 401 || rpcCode === -32001;

        if (!isAuthFailure) throw this.#toPublicError(error);

        await this.disconnect();

        if (isUnauthorizedError) {
          // The transport already started the authorization flow and stored the URL.
          throw new AuthRequiredError(
            this.provider.getPendingAuthorizationUrl(),
            'Swiggy authorization expired. Re-authenticate via /api/swiggy/connect.',
          );
        }

        if (retriedAfterRefresh) {
          throw new AuthRequiredError(
            this.provider.getPendingAuthorizationUrl(),
            'Swiggy session is no longer valid. Re-authenticate via /api/swiggy/connect.',
          );
        }
        retriedAfterRefresh = true;

        const result = await auth(this.provider, { serverUrl: new URL(this.config.mcpUrl) });
        if (result !== 'AUTHORIZED') {
          throw new AuthRequiredError(
            this.provider.getPendingAuthorizationUrl(),
            'Swiggy authorization is required. Visit /api/swiggy/connect to authenticate.',
          );
        }
        // Loop: connect() builds a fresh transport with the refreshed token.
      }
    }
  }

  async listTools() {
    return this.#withAuthRetry(async () => {
      const { client } = await this.connect();
      const tools = [];
      const seenCursors = new Set();
      let cursor;

      for (;;) {
        const page = await client.listTools(cursor ? { cursor } : undefined);
        tools.push(...page.tools);
        if (!page.nextCursor || seenCursors.has(page.nextCursor)) break;
        seenCursors.add(page.nextCursor);
        cursor = page.nextCursor;
      }

      return {
        serverInfo: client.getServerVersion() || null,
        capabilities: client.getServerCapabilities() || null,
        count: tools.length,
        tools,
      };
    });
  }

  async callTool(name, args = {}) {
    return this.#withAuthRetry(async () => {
      const { client } = await this.connect();
      const result = await client.callTool({ name, arguments: args });
      return readToolData(result);
    });
  }

  #toPublicError(error) {
    if (error instanceof StreamableHTTPError) {
      const status = error.code;
      const raw = String(error.message || '');
      const isHtml = /<html[\s>]/i.test(raw);
      const summary = isHtml
        ? 'Swiggy returned an HTML error page instead of a JSON-RPC response.'
        : raw.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 300);
      return new UpstreamHttpError(
        `Swiggy MCP returned HTTP ${status}${summary ? `: ${summary}` : ''}`,
        { upstreamStatus: status },
      );
    }
    return error;
  }
}
