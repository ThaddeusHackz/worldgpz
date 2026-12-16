![WORLDGPZ](https://img.shields.io/badge/WORLDGPZ-GEOSPATIAL_01-008EC4?style=for-the-badge)

# WORLDGPZ · Global monitoring map

Explore earthquake reports, news, market data and space weather with links back to public sources.

[Run locally](../README.md#run-locally) · [Provider coverage](../README.md#provider-coverage) · [Configuration and deployment](../README.md)

```mermaid
flowchart LR
 P[Public feeds] --> S[Express] --> M[Interactive map]
 M --> R[Source review]
```

**Reading a signal:** open a marker, check the original timestamp and compare it with the provider's update interval. A quiet layer can mean delayed data rather than no events. Treat optional AI summaries as a starting point for checking the source.
