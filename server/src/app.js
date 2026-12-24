import express from 'express';
import cors from 'cors';
import { StreamableHTTPClientTransport, StreamableHTTPError } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { AuthRequiredError, ToolCallError, UpstreamHttpError } from './errors.js';

function optionalInt(value, name, { min = 1, max = 10_000 } = {}) {
  if (value === undefined || value === '') return undefined;
  const n = Number(value);
  if (!Number.isInteger(n) || n < min || n > max) {
    const error = new Error(`${name} must be an integer between ${min} and ${max}.`);
    error.status = 400;
    throw error;
  }
  return n;
}

function parseLocation(query) {
  const addressId = typeof query.addressId === 'string' && query.addressId.trim() ? query.addressId.trim() : undefined;

  const hasLat = query.latitude !== undefined && query.latitude !== '';
  const hasLng = query.longitude !== undefined && query.longitude !== '';
  let latitude;
  let longitude;

  if (hasLat || hasLng) {
    if (!hasLat || !hasLng) {
      const error = new Error('Provide latitude and longitude together.');
      error.status = 400;
      throw error;
    }
    latitude = Number(query.latitude);
    longitude = Number(query.longitude);
    if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
      const error = new Error('latitude must be a number between -90 and 90.');
      error.status = 400;
      throw error;
    }
    if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
      const error = new Error('longitude must be a number between -180 and 180.');
      error.status = 400;
      throw error;
    }
  }

  if (!addressId && latitude === undefined) {
    const error = new Error('Provide either addressId (from /api/swiggy/addresses) or latitude and longitude.');
    error.status = 400;
    throw error;
  }

  return addressId ? { addressId } : { latitude, longitude };
}

export function createApp({ config, store, provider, swiggy }) {
  const app = express();
  app.disable('x-powered-by');
  app.use(cors({ origin: config.frontendOrigin }));
  app.use(express.json({ limit: '100kb' }));

  // Minimal request logging; never logs query strings, headers, bodies, or tokens.
  app.use((req, res, next) => {
    const startedAt = Date.now();
    res.on('finish', () => {
      console.log(`${req.method} ${req.path} -> ${res.statusCode} (${Date.now() - startedAt}ms)`);
    });
    next();
  });

  const wrap = (handler) => (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };

  app.get('/health', (req, res) => {
    res.json({ ok: true, service: 'zestify-swiggy-mcp-backend' });
  });

  app.get(
    '/api/swiggy/status',
    wrap((req, res) => {
      res.json(swiggy.getStatus());
    }),
  );

  // Starts OAuth (discovery -> DCR -> PKCE authorization URL). Redirects the
  // browser to Swiggy, or returns JSON with ?format=json.
  app.get(
    '/api/swiggy/connect',
    wrap(async (req, res) => {
      if (req.query.force === 'true') {
        await swiggy.disconnect();
        provider.invalidateCredentials('tokens');
      }

      try {
        await swiggy.connect();
        return res.json({
          connected: true,
          message: 'Already authenticated with Swiggy Food MCP. Try /api/swiggy/tools.',
        });
      } catch (error) {
        if (!(error instanceof AuthRequiredError)) throw error;
        if (!error.authorizationUrl) {
          return res.status(500).json({
            error: 'oauth_start_failed',
            message: 'OAuth started but no authorization URL was produced.',
          });
        }
        if (req.query.format === 'json') {
          return res.json({
            connected: false,
            authorizationUrl: error.authorizationUrl,
            instructions:
              'Open authorizationUrl in a browser, complete Swiggy phone + OTP login. The callback is handled by the backend.',
          });
        }
        return res.redirect(302, error.authorizationUrl);
      }
    }),
  );

  // Exact redirect URI target for Swiggy OAuth. Verifies CSRF state, swaps the
  // authorization code (+ PKCE verifier) for tokens on the server.
  app.get(
    '/oauth/callback',
    wrap(async (req, res) => {
      const { code, state, error, error_description: errorDescription } = req.query;

      if (error) {
        return res.status(400).json({
          error: 'oauth_error',
          oauth_error: String(error),
          error_description: errorDescription ? String(errorDescription) : undefined,
        });
      }
      if (typeof code !== 'string' || !code || typeof state !== 'string' || !state) {
        return res.status(400).json({
          error: 'invalid_callback',
          message: 'Missing authorization code or state parameter.',
        });
      }
      if (!provider.verifyState(state)) {
        return res.status(400).json({
          error: 'invalid_state',
          message: 'OAuth state mismatch or expired. Restart the flow at /api/swiggy/connect.',
        });
      }

      // A replayed/expired callback makes the SDK's token-exchange error path
      // call invalidateCredentials('tokens'). Never let a failed callback delete
      // an already-authenticated session.
      const credentialsBeforeExchange = provider.snapshot();

      const transport = new StreamableHTTPClientTransport(new URL(config.mcpUrl), {
        authProvider: provider,
      });
      let exchangeError;
      try {
        await transport.finishAuth(code);
      } catch (error) {
        exchangeError = error;
      } finally {
        await transport.close().catch(() => {});
      }
      if (exchangeError) {
        provider.restoreMissing(credentialsBeforeExchange);
        console.error('OAuth authorization code exchange failed:', exchangeError?.message || exchangeError);
        return res.status(400).json({
          error: 'oauth_exchange_failed',
          message: exchangeError?.message || 'Authorization code exchange failed.',
          hint: 'Authorization codes are single-use and expire in 120 seconds. Restart at /api/swiggy/connect.',
        });
      }

      await swiggy.disconnect();
      provider.clearPendingAuthorization();

      const status = swiggy.getStatus();
      return res.json({
        ok: true,
        connected: status.authenticated,
        tokenExpiresAt: status.tokenExpiresAt,
        next: ['/api/swiggy/tools', '/api/swiggy/addresses?page=1&pageSize=10'],
      });
    }),
  );

  app.get(
    '/api/swiggy/tools',
    wrap(async (req, res) => {
      const result = await swiggy.listTools();
      res.json(result);
    }),
  );

  app.get(
    '/api/swiggy/addresses',
    wrap(async (req, res) => {
      const args = {};
      const page = optionalInt(req.query.page, 'page', { min: 1, max: 1000 });
      const pageSize = optionalInt(req.query.pageSize, 'pageSize', { min: 1, max: 10 });
      if (page !== undefined) args.page = page;
      if (pageSize !== undefined) args.pageSize = pageSize;

      const data = await swiggy.callTool('get_addresses', args);
      res.json({ success: true, data });
    }),
  );

  app.get(
    '/api/swiggy/restaurants/search',
    wrap(async (req, res) => {
      const query = typeof req.query.query === 'string' ? req.query.query.trim() : '';
      if (!query) {
        return res.status(400).json({
          error: 'invalid_request',
          message: 'query is required (e.g. ?query=biryani&addressId=...).',
        });
      }
      const location = parseLocation(req.query);
      const args = { query, ...location };
      const offset = optionalInt(req.query.offset, 'offset', { min: 0, max: 1000 });
      if (offset !== undefined) args.offset = offset;

      const data = await swiggy.callTool('search_restaurants', args);
      res.json({ success: true, data });
    }),
  );

  app.get(
    '/api/swiggy/restaurants/:restaurantId/menu',
    wrap(async (req, res) => {
      const restaurantId = req.params.restaurantId;
      if (!restaurantId || !restaurantId.trim()) {
        return res.status(400).json({ error: 'invalid_request', message: 'restaurantId is required.' });
      }
      const location = parseLocation(req.query);
      const args = { restaurantId: restaurantId.trim(), ...location };
      const page = optionalInt(req.query.page, 'page', { min: 1, max: 1000 });
      const pageSize = optionalInt(req.query.pageSize, 'pageSize', { min: 1, max: 8 });
      if (page !== undefined) args.page = page;
      if (pageSize !== undefined) args.pageSize = pageSize;

      const data = await swiggy.callTool('get_restaurant_menu', args);
      res.json({ success: true, data });
    }),
  );

  app.use((req, res) => {
    res.status(404).json({ error: 'not_found', message: `No route for ${req.method} ${req.path}` });
  });

  // eslint-disable-next-line no-unused-vars
  app.use((error, req, res, next) => {
    if (error instanceof AuthRequiredError) {
      return res.status(401).json({
        error: 'auth_required',
        message: error.message,
        authorizationUrl: error.authorizationUrl,
        connect: '/api/swiggy/connect',
      });
    }
    if (error instanceof ToolCallError) {
      return res.status(502).json({
        error: 'swiggy_tool_error',
        message: error.message,
        reportId: error.reportId || undefined,
        reportHint: error.reportHint || undefined,
      });
    }
    if (error instanceof UpstreamHttpError) {
      console.error(`Swiggy upstream error (HTTP ${error.upstreamStatus ?? 'unknown'}): ${error.message}`);
      return res.status(502).json({
        error: 'swiggy_upstream_error',
        message: error.message,
        upstreamStatus: error.upstreamStatus,
      });
    }
    if (error instanceof StreamableHTTPError) {
      return res.status(502).json({
        error: 'swiggy_transport_error',
        message: 'Swiggy MCP returned an upstream error.',
        status: error.code,
      });
    }
    if (error?.status === 400) {
      return res.status(400).json({ error: 'invalid_request', message: error.message });
    }
    console.error('Unhandled backend error:', error?.stack || error?.message || error);
    return res.status(500).json({ error: 'internal_error', message: 'Unexpected backend error.' });
  });

  return app;
}
