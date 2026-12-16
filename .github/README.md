![WORLDGPZ](https://img.shields.io/badge/WORLDGPZ-Open_data-0077a6?style=for-the-badge)

# WORLDGPZ · A map of public signals

Follow earthquake reports, markets, news and space weather on one dashboard. Each layer has its own clock. Check the original source before treating two nearby events as related.

[Provider coverage](../README.md#provider-coverage) · [HTTP endpoints](../README.md#http-endpoints) · [Deployment and configuration](../README.md) · [MIT](../LICENSE)

```mermaid
flowchart LR
 A[Public feeds] --> B[Express adapters] --> C[React map]
 C --> D[Original source]
```

## Run locally · Node.js 20+ and npm

```sh
npm ci
npm --prefix client ci
cp .env.example .env
# Configure your chosen providers in the server environment.
npm start
```

In another terminal run `npm --prefix client run dev`. Open [localhost:5173](http://localhost:5173). Vite forwards `/api` to Express on port 3000.

## Read a marker

1. Open an event and compare the occurrence time with the source publication time.
2. Check the provider's update interval. An empty layer can mean delayed data.
3. Verify any AI summary against the linked report.

For a missing marker, include the layer, UTC time and source URL. Start with [server adapters](../server) for data issues or the [client](../client) for rendering issues. Run `npm test` before submitting a fix.
