# Zestify — Swiggy Food MCP Backend

Isolated Node.js + Express backend that connects to the official Swiggy Food MCP server over Streamable HTTP using OAuth 2.1 + PKCE. All OAuth state, client registration, PKCE verifier, access tokens, and refresh tokens stay server-side (encrypted at rest).

The existing React/Vite frontend is not modified.

## Requirements

- Node.js 20+ (tested on v24)
- A Swiggy account (phone + OTP login in the browser)

No Swiggy API key or client secret is required. The backend performs Dynamic Client Registration automatically, as documented at https://mcp.swiggy.com/builders/docs/start/authenticate/.

## Setup

```bash
cd server
npm install
# .env already exists for local dev; re-create from .env.example if needed:
# copy .env.example .env  (and generate TOKEN_ENCRYPTION_KEY)
npm start
```

Server defaults to `http://127.0.0.1:3001`.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `HOST` | Bind address (default `127.0.0.1`) |
| `PORT` | Backend port (default `3001`) |
| `NODE_ENV` | `development` / `production` (production requires HTTPS redirect URI) |
| `SWIGGY_MCP_URL` | `https://mcp.swiggy.com/food` (staging after approval: `https://mcp-staging.swiggy.com/food`) |
| `SWIGGY_REDIRECT_URI` | Must exactly match the registered callback: `http://localhost:3001/oauth/callback` |
| `FRONTEND_ORIGIN` | CORS origin (existing Vite app: `http://localhost:5173`) |
| `TOKEN_ENCRYPTION_KEY` | 64 hex chars (32 bytes); encrypts the server-side session file |

## Local authentication (manual step)

1. Start the backend: `npm start`
2. Open `http://localhost:3001/api/swiggy/connect` in a browser.
3. Complete Swiggy phone + OTP login. Swiggy redirects to `http://localhost:3001/oauth/callback`; the backend exchanges the code, encrypts and stores the tokens in `server/.data/swiggy-session.enc`.
4. The browser shows `{ "ok": true, "connected": true, ... }`.

Use `GET /api/swiggy/connect?format=json` to get the authorization URL without a redirect.

## Endpoints

| Method | Path | Description |
| --- | --- | --- |
| GET | `/health` | Liveness check |
| GET | `/api/swiggy/status` | Connection status (no tokens exposed) |
| GET | `/api/swiggy/connect` | Start/resume OAuth (redirects; `?format=json` for JSON; `?force=true` to re-auth) |
| GET | `/oauth/callback` | OAuth redirect target (state validation + code exchange) |
| GET | `/api/swiggy/tools` | Dynamically list tools via MCP `tools/list` |
| GET | `/api/swiggy/addresses?page=1&pageSize=10` | Calls `get_addresses` |
| GET | `/api/swiggy/restaurants/search?query=biryani&addressId=...` | Calls `search_restaurants` (read-only) |
| GET | `/api/swiggy/restaurants/:restaurantId/menu?addressId=...` | Calls `get_restaurant_menu` (read-only) |

Search and menu also accept `latitude` + `longitude` instead of `addressId`, as documented by Swiggy.

## Notes / scope

- Single-user server-side session for local integration. Multi-user/Firebase-user binding is not implemented yet.
- No ordering, cart, filters, LLM, or voice features are implemented; only read-only tools are exposed as endpoints.
- `place_food_order` is not exposed and must not be retried blindly (non-idempotent per Swiggy docs).
- Local development uses Swiggy's production endpoint with a `localhost` redirect URI (allowed for dev). For safe seeded-data testing, apply for staging access and switch `SWIGGY_MCP_URL` to `https://mcp-staging.swiggy.com/food`.
