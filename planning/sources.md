# Editorial sources, geodata and licensing register

**Public repository notice:** this folder is NOT private. Do not store API keys, personal contact details, passport numbers, booking references, or confidential sailing documents. Private material belongs outside the public repo in access-controlled storage.

## Data conventions

- Markdown files are the human-facing trip documentation.
- `docs/data/places.geojson` is the version-controlled **single location dataset**: stable IDs, island, category, notes, link, position provenance, verification status and coordinates.
- `docs/data/route.geojson` is a **schematic geographic itinerary link** between island reference points. It is explicitly **not a navigable track**.
- Individual maps, map numbered lists and overview route should draw from the same GeoJSON location IDs, rather than copy coordinates independently.
- Each new place should record: ID, lat/lon, geometry/coordinate accuracy, source URL, date checked, physical location (e.g. mooring field vs exact mooring ball), legal/access restrictions, boat LOA/draft constraints, contact, opening hours and reliability status.
- If verified coordinates are unavailable, use an approximate place marker with an explicit disclaimer; **do not invent mooring-ball coordinates**.

## Cartography and source candidates

| Layer or dataset | Candidate reference | Notes |
|---|---|---|
| Basemap | https://www.openstreetmap.org/ | OSM attribution required; use responsibly licensed tile service, not bulk scraping public OSM tile endpoints. |
| Marine ENCs / depths | https://nauticalcharts.noaa.gov/ | NOAA coverage and availability vary; chart and depth layers must be verified and kept distinct from official onboard navigation. |
| Water levels and tides | https://tidesandcurrents.noaa.gov/ | Verify appropriate station and tidal datum. |
| Marine weather | https://www.weather.gov/marine/ | Forecast issue time and geographic area must be recorded. |
| Marine weather overlays | https://nowcoast.noaa.gov/ | Verify service terms and available overlays. |
| St. John moorings | https://www.nps.gov/viis/planyourvisit/quick-mooring-information.htm | Confirm limits, overnight fees, and closures. |
| St. Croix marina | https://stcroixmarinecenter.com/marina/ | Confirm paid mooring availability and vessel compatibility. |
| Charter operator | https://waypoints.com/destinations/us-virgin-islands/usvi-faq/ | Confirm vessel-specific written approval. |
| Satellite / aerial imagery | Provider TBD | Display only through properly licensed services. |
| Buildings / contours | OSM, approved GIS provider TBD | Track version, attribution, provenance and licensing. |

## Weather lifecycle

Before operational forecast range: show **forecast pending**; separately calculate fixed sunrise/sunset and lunar phase/rise/set by location/date with cited astronomical source. Once forecasts are valid, record issue time, marine zone, source and hourly forecasts where available. Refresh close to departure and at least daily during passage planning. Never pretend to predict rain windows 10 days ahead from climatology.

## Documentation status

Starting points only. Cross-check all inherited itinerary claims and coordinates; many were approximate or conflicting. Each island page starts with a verification register and clearly marks unconfirmed lodging. GPS charted routes and formal passage waypoints have not been validated.
