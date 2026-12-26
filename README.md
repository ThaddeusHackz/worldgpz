<p align="center"><img src="docs/readme/banner.svg" alt="WORLDGPZ. Every signal. One eye on the world." width="100%"></p>

<p align="center"><img src="docs/readme/preview.gif" alt="WORLDGPZ interface in motion" width="85%"></p>

# WORLDGPZ — God’s Eye

### Real-time global signal intelligence dashboard by ThaddeusTechz

**Every signal. One eye on the world.**

WORLDGPZ combines public geospatial feeds, configurable server-side provider adapters, market and economic indicators, live news, and optional AI-assisted analysis in a responsive map-led dashboard. Integrations are proxied by Express; the browser calls same-origin `/api` routes and never receives provider credentials. When a source is unavailable or unconfigured, the interface reports its state rather than presenting fabricated live data.

## Features

- Three purpose-built workspaces: **Monitor**, cinematic **Watchroom**, and the interactive **Evidence Analyst**.
- Expansive orbital/surface views, geographic observation concentrations, evidence threads, regional lenses and a source-time scrubber.
- Named browser-local monitoring missions and a deduplicated local observation inbox while the Watchroom is open; no implied background/push monitoring.
- Public deterministic evidence questions with citations, plus authenticated, cost-bounded Tavily research for administrators.
- Public BBC World and Al Jazeera RSS newsroom fallbacks alongside NewsAPI/GDELT, retaining publisher names and original dates.
- Mission Control workspace with category/severity/time filters, evidence dossiers, browser-local watchlists, JSON snapshot exports, and a keyboard command palette.
- Evidence-linked AI briefings with citations and deterministic fallback, optional device-native read-aloud, and a 30-minute process-local paid-request cooldown.
- Purposeful motion graphics with reduced-motion support; context watchpoints and stale observations are not presented as current live incidents.
- Responsive dark dashboard with MAP / WIRE / GLOBE views, a Leaflet/OpenStreetMap 2D map, optional Three.js orbital globe, region and severity filters, keyword filtering, shareable map URLs, selectable signal layers, time windows, adaptive marker clustering, searchable locations, live event stream, and keyboard shortcuts.
- Browser-local dashboard workspaces with World, Finance, Crisis, Infrastructure, and Space & Environment presets, per-panel visibility, drag/arrow reordering, and resizable side-rail panels.
- Compact 15-minute dashboard snapshots with a 7-day local history browser for captured events, headlines, market counts and source status.
- Local stock/crypto ticker watchlists (up to 50 symbols) with same-origin quote lookup, source-filtered headlines, and browser-local place/keyword alerts.
- Event, news, weather, aviation, maritime, ISS/launch, satellite-fire, prediction-market, outbreak-monitoring, market, energy, macroeconomic, webcam and AI-briefing panels, plus server-side analyst Q&A and source-linked country briefs.
- Server-Sent Events for shared provider snapshots, provider health, and connection status, plus a stateless read-only MCP HTTP endpoint with seven bounded data tools.
- Provider caching, request timeouts, stale/partial-data handling, and per-source health reporting.
- Admin sign-in with HTTP-only session cookies, provider refresh/test tools, an in-memory operational log, encrypted API-key management, and a browser-local keyword/place watchlist with opt-in desktop alerts. Admin-managed keys are encrypted with AES-256-GCM before storage; PostgreSQL-backed storage is enabled by the Render blueprint.
- Express serves the built Vite application in production; no cross-origin client API calls are required.

A capability-by-capability status and known gaps are tracked in [`docs/FEATURE_COVERAGE.md`](docs/FEATURE_COVERAGE.md). Coverage is intentionally described as partial where upstream access, geography or analytical validation is incomplete; no one-to-one feature parity is claimed.

## Provider coverage

The application registers 21 server-side sources. Availability depends on provider access, credentials, terms, quotas, and upstream status.

| Source | Dashboard role | Configuration |
|---|---|---|
| USGS | Earthquakes | Public feed |
| NASA EONET | Natural events | Public feed |
| GDELT | News fallback / intelligence | Public feed |
| NOAA SWPC | Space weather | Public feed |
| ReliefWeb | Humanitarian reports | Public feed |
| Open-Meteo / OpenWeather | Global weather | Open-Meteo public; `OPENWEATHER_API_KEY` optional |
| NewsAPI | News wire | `NEWS_API_KEY`; GDELT fallback |
| ACLED | Conflict reports | `ACLED_EMAIL`, `ACLED_PASSWORD` and eligible API access |
| OpenSky | Aircraft positions | `OPENSKY_CLIENT_ID`, `OPENSKY_CLIENT_SECRET` |
| AISStream | Vessel positions | `AISSTREAM_API_KEY` and an active WebSocket entitlement |
| NASA FIRMS | Satellite fire detections | `NASA_FIRMS_API_KEY` |
| Finnhub | Market quotes / FX | `FINNHUB_API_KEY` |
| U.S. EIA | Energy series | `EIA_API_KEY` |
| FRED | Economic series | `FRED_API_KEY` |
| Windy | Webcam metadata | `WINDY_API_KEY` |
| YouTube Data API | Search for public live streams | `YOUTUBE_API_KEY` |
| OpenAI Responses API | News briefing, source-grounded analyst Q&A, and supported-country briefs | `OPENAI_API_KEY` (server-side only); optional `OPENAI_MODEL` |
| Where The ISS At | ISS position | Public feed |
| WHO Disease Outbreak News | Recent official outbreak notices | Public OData feed; sorted by publication time |
| Polymarket Gamma / Manifold Markets fallback | Active probabilities ranked by 24-hour volume; Manifold is explicitly labelled as a community play-money fallback | Public feeds; no key; upstream reachability is not guaranteed |
| The Space Devs Launch Library 2 | Upcoming mission, vehicle, provider and launch-window schedule | Public feed; no key; rate limits apply |

The newsroom can use GDELT when NewsAPI is absent or unavailable; weather uses Open-Meteo when OpenWeather is absent or fails; the briefing uses a clearly labelled local headline digest without `OPENAI_API_KEY`. OpenAI powers model-backed briefings, analyst answers, and supported-country briefs when configured; every model-backed feature uses the server-side `OPENAI_API_KEY`. The WHO, Polymarket and Manifold integrations are cached server-side and report upstream failures as unavailable/stale data. A Polymarket outage falls back to Manifold, whose play-money probabilities and volume units are labelled separately. These fallbacks do not imply that data is complete or verified.

Briefings also accept the server-side `OPENAI_API_KEY` and `OPENROUTER_API_KEY` aliases. Leave `AI_BASE_URL` and `AI_MODEL` unset to use defaults for the selected provider. `AI_API_KEY` takes precedence, then OpenAI, then OpenRouter. Device read-aloud uses your browser's speech service, not ElevenLabs; browser/OS support and voice availability vary. There is no payment, Cloudflare administration, or MongoDB integration merely because those keys were supplied in a prompt.

To select OpenRouter, set `OPENROUTER_API_KEY` and leave `AI_API_KEY`/`OPENAI_API_KEY` blank; its default model is `openai/gpt-4o-mini`. A key that works for metadata may still be blocked for generation. Provider health exposes `generativeAvailable` and safe fallback diagnostics rather than claiming a local digest is successful AI generation. `TAVILY_API_KEY` enables the authenticated research panel, not public unlimited search.

## Run locally

Requirements: Node.js 20+ (Node 22 recommended) and npm.

```sh
npm ci
npm --prefix client ci
cp .env.example .env
# Add only credentials you control to the server-side .env file.
npm start
```

In a second terminal, run the Vite development client:

```sh
npm --prefix client run dev
```

Open `http://localhost:5173`; Vite forwards `/api` to Express on port 3000. For production-like local serving, run `npm run build` and then `npm start` to serve `client/dist` through Express. Run the automated suite with `npm test`.

## Configuration and security

- No real API key, admin password, JWT secret, or database credential is committed. `.env.example` contains names and blank placeholders only.
- Admin sign-in stays disabled until `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH` (recommended) or `ADMIN_PASSWORD`, and a unique `JWT_SECRET` of at least 32 characters are configured.
- Set a separate, unique `API_KEY_ENCRYPTION_SECRET` for admin-managed keys. Keep it safe and backed up: losing it makes encrypted database values unreadable.
- Set `DATABASE_URL` to PostgreSQL for credentials to persist across restarts. Without it, keys saved through the panel are encrypted in process memory only and will be lost on restart.
- Deployment environment variables override admin-stored values. Full credential values are never returned by the admin API; the panel displays only a mask.
- Treat credentials pasted into chats, issues, logs, or public prompts as exposed. Revoke and rotate them with each provider before using this deployment. This repository does not copy credentials from a prompt.
- API-key entry and authentication are server-side. Logs intentionally omit request bodies, headers, cookies, query strings, and credential values.

## Render deployment

`render.yaml` defines the Node web service and a PostgreSQL database. It uses Render's current `0.5c-512mb` web-service and `0.1c-256mb` Postgres plan IDs; review the selected plans, region, and billing before creating the blueprint because these plans may incur charges ([Render compute-plan reference](https://render.com/docs/compute-plans)).

1. Create the Blueprint from the intended repository branch and review the service/database plan.
2. In the Render dashboard, set the unsynchronized values: `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, `JWT_SECRET`, and `API_KEY_ENCRYPTION_SECRET`. Set `AI_API_KEY` (or the `OPENAI_API_KEY` alias) to enable model-backed briefings, analyst chat, and country briefs; add other provider credentials only when available.
   The updated Blueprint generates independent JWT and key-encryption secrets automatically. For an existing service, verify these are configured and preserve the encryption secret rather than replacing it.
3. Use a newly generated bcrypt password hash for `ADMIN_PASSWORD_HASH`; do not enter or commit a production plaintext password. Use distinct random values for the JWT and key-encryption secrets.
4. Confirm `DATABASE_URL` is attached by the blueprint and inspect `/api/health` and `/api/providers/health` after the deploy.
5. Open `/login`, sign in, and verify the admin console reports PostgreSQL storage before saving provider credentials.

The repository includes the Render blueprint and production build command. Selected public feeds have been checked locally, but a live Render deployment and private credential verification have **not** been performed from this workspace. A green application health check only confirms the web process responds; provider availability is shown separately.

See [the deployment guide](docs/DEPLOYMENT.md) for the release checklist, security notes, troubleshooting, and cost boundaries. Run `npm run check` for tests/build/production smoke verification and `npm run providers:check` for read-only public-source diagnostics. Release checks run on GitHub pull requests and `main`; Render also runs tests before compiling a release. Local public-source verification is not proof of a successful Render deployment or of private credential validity.

See [the intelligence guide](docs/INTELLIGENCE.md) for workflow methods, geography/time boundaries, local alert storage and AI/research cost gates. For reproducible browser checks, install the development dependencies and Chromium (`npx playwright install --with-deps chromium`), then run `npm run test:browser` or `npm run check:full`. Browser fixtures are explicitly labelled; live-provider checks are separate.

## HTTP endpoints

- `GET /api/health`, `GET /api/providers/health`
- `GET /api/events` and `/api/events/{seismic,natural,conflicts,fires}`
- `GET /api/news`, `GET /api/news/headlines`, `GET /api/intel`, `/api/intel/briefing`, `/api/intel/sentiment`, `/api/intel/focal-points`
- `POST /api/intel/chat` and `POST /api/intel/country-brief` — server-side analyst answers and source-linked country briefs (AI key required; rate-limited).
- `GET /api/intel/mission?hours=24` — bounded evidence window (1–168 hours), dated observed priorities, source coverage and explicit limitations; not an official risk assessment.
- `GET /api/intel/watchroom?hours=24` — geographic clusters, hourly source-time buckets and descriptive source threads.
- `POST /api/intel/ask` — public deterministic evidence retrieval; JSON `{ "question": "What earthquake observations are available?" }`.
- `POST /api/admin/research` — authenticated Tavily search; JSON `{ "query": "USGS official earthquakes" }`, cached and quota-gated.
- `GET /api/weather`, `/api/weather/:city`, `/api/flights`, `/api/flights/military`, `/api/ships`, `/api/iss`, `/api/launches`
- `GET /api/markets`, `/api/markets/forex`, `/api/markets/watchlist?symbols=AAPL,MSFT`, `/api/predictions`, `/api/outbreaks`, `/api/energy`, `/api/economics`, `/api/media/webcams` and `/api/media/webcams/:region`
- `GET /api/situational`, `/api/situational/countries`, `/api/situational/chokepoints`, `/api/situational/risk`
- `GET /api/stream` (Server-Sent Events); `POST /api/mcp` (read-only MCP JSON-RPC tools; no OAuth or account-scoped access)
- `/api/admin/*` and `/api/auth/*` are protected by server-side authentication where applicable.

## Data notes

Country-risk scores and strategic-risk/chokepoint statuses are heuristic indicators derived from available feeds and editorial baselines. They are not official risk assessments, verified forecasts, vessel-traffic telemetry, closure notices, or operational advice. Context watchpoints are static markers, not current event reports. Provider records may be delayed, incomplete, rate-limited, or unavailable.

## Attribution

WORLDGPZ God’s Eye is developed by **ThaddeusTechz**.

© 2026 ThaddeusTechz. All rights reserved.
