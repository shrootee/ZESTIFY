import crypto from 'node:crypto';

/**
 * OAuthClientProvider implementation for Swiggy MCP.
 *
 * The MCP SDK drives discovery, Dynamic Client Registration, PKCE (S256),
 * authorization-code exchange and refresh-token rotation through this
 * interface. All state is stored server-side in the encrypted session store.
 */
export class SwiggyOAuthProvider {
  constructor(store, config) {
    this.store = store;
    this.config = config;
  }

  get redirectUrl() {
    return this.config.redirectUri;
  }

  get clientMetadata() {
    return {
      client_name: 'Zestify Local Integration',
      redirect_uris: [this.config.redirectUri],
      grant_types: ['authorization_code', 'refresh_token'],
      response_types: ['code'],
      token_endpoint_auth_method: 'none',
      // Register the scopes up front. Without this, DCR stores a client with no
      // scopes and the issued token is rejected by /food with HTTP 403.
      scope: 'mcp:tools mcp:resources mcp:prompts',
    };
  }

  state() {
    const state = crypto.randomBytes(32).toString('base64url');
    this.store.update((data) => {
      data.state = state;
    });
    return state;
  }

  clientInformation() {
    return this.store.read().clientInformation;
  }

  saveClientInformation(clientInformation) {
    this.store.update((data) => {
      // Persist exactly what the SDK provides (includes issuer binding).
      data.clientInformation = clientInformation;
    });
  }

  tokens() {
    return this.store.read().tokens;
  }

  saveTokens(tokens) {
    this.store.update((data) => {
      // Persist exactly what the SDK provides (includes rotated refresh_token
      // and issuer binding). Never log this object.
      data.tokens = tokens;
      const expiresIn = Number(tokens.expires_in);
      data.tokenExpiresAt =
        Number.isFinite(expiresIn) && expiresIn > 0
          ? new Date(Date.now() + expiresIn * 1000).toISOString()
          : null;
    });
  }

  redirectToAuthorization(authorizationUrl) {
    this.store.update((data) => {
      data.authorizationUrl = authorizationUrl.toString();
    });
  }

  saveCodeVerifier(codeVerifier) {
    this.store.update((data) => {
      data.codeVerifier = codeVerifier;
    });
  }

  codeVerifier() {
    const verifier = this.store.read().codeVerifier;
    if (!verifier) throw new Error('No PKCE code verifier is stored for the pending authorization.');
    return verifier;
  }

  saveDiscoveryState(discoveryState) {
    this.store.update((data) => {
      data.discoveryState = discoveryState;
    });
  }

  discoveryState() {
    return this.store.read().discoveryState;
  }

  invalidateCredentials(scope) {
    this.store.update((data) => {
      if (scope === 'all' || scope === 'tokens') {
        delete data.tokens;
        delete data.tokenExpiresAt;
      }
      if (scope === 'all' || scope === 'client') {
        delete data.clientInformation;
      }
      if (scope === 'all' || scope === 'verifier') {
        delete data.codeVerifier;
      }
      if (scope === 'all' || scope === 'client' || scope === 'discovery') {
        delete data.discoveryState;
      }
    });
  }

  getPendingAuthorizationUrl() {
    return this.store.read().authorizationUrl || null;
  }

  // Snapshot/restore used around OAuth code exchange: the SDK invalidates
  // credentials when the token endpoint rejects a code, which must not destroy
  // an existing authenticated session on a replayed or expired callback.
  snapshot() {
    return this.store.read();
  }

  restoreMissing(snapshot) {
    if (!snapshot) return;
    this.store.update((data) => {
      for (const key of [
        'discoveryState',
        'clientInformation',
        'state',
        'codeVerifier',
        'authorizationUrl',
        'tokens',
        'tokenExpiresAt',
      ]) {
        if (data[key] === undefined && snapshot[key] !== undefined) {
          data[key] = snapshot[key];
        }
      }
    });
  }

  verifyState(state) {
    const stored = this.store.read().state;
    if (typeof stored !== 'string' || typeof state !== 'string' || !stored || !state) return false;
    const a = Buffer.from(stored);
    const b = Buffer.from(state);
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  }

  clearPendingAuthorization() {
    this.store.update((data) => {
      delete data.authorizationUrl;
      delete data.state;
      delete data.codeVerifier;
    });
  }
}
