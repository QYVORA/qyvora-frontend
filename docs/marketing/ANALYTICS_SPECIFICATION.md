# Analytics specification

No dedicated campaign analytics collector is configured in this frontend. Existing optional analytics storage is consent-gated and defaults off. This change adds no tracker, external dependency, fingerprint, or personal-data collection.

If campaign analytics are added, record only aggregate campaign id and event (`impression`, `click`, `dismiss`, or verified conversion), gate all optional collection on analytics consent, and keep rendering independent of the collector. Do not claim impressions or conversions are measured until a consent-aware collector and destination attribution are connected.

