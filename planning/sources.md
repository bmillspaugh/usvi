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
| NOAA nautical chart display | [NOAA chart services](https://nauticalcharts.noaa.gov/data/gis-data-and-services.html) | NOAAChartDisplay WMS, layers 0–12, EPSG:3857. Chart imagery only; not an official onboard chart substitute. Tile availability to test after deployment. |
| Depth relief | [GEBCO WMS](https://www.gebco.net/data-products/gebco-web-services) | gebco_latest_2 on wms.gebco.net/mapserv; coarse regional relief, not navigational soundings or clearance data. |
| Astronomical calculations | [PyEphem](https://rhodesmill.org/pyephem/) and [USNO independent check](https://aa.usno.navy.mil/data/RS_OneDay) | Build-time computed sun/moon times at approximate reference points in AST; not tide predictions. |
| Water levels and tides | https://tidesandcurrents.noaa.gov/ | Verify appropriate station and tidal datum. |
| Marine weather | https://www.weather.gov/marine/ | Forecast issue time and geographic area must be recorded. |
| Marine weather overlays | https://nowcoast.noaa.gov/ | Verify service terms and available overlays. |
| St. John moorings | https://www.nps.gov/viis/planyourvisit/quick-mooring-information.htm | Confirm limits, overnight fees, and closures. |
| St. Croix marina | https://stcroixmarinecenter.com/marina/ | Confirm paid mooring availability and vessel compatibility. |
| Charter operator | https://waypoints.com/destinations/us-virgin-islands/usvi-faq/ | Confirm vessel-specific written approval. |
| Satellite / aerial imagery | [Esri World Imagery](https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer) | Interactive service with attribution, no download or bulk caching; service/terms and actual display still to verify. |
| Buildings / contours | OSM, approved GIS provider TBD | Track version, attribution, provenance and licensing. |

## Weather lifecycle

Before operational forecast range: show **forecast pending**; separately calculate fixed sunrise/sunset and lunar phase/rise/set by location/date with cited astronomical source. Once forecasts are valid, record issue time, marine zone, source and hourly forecasts where available. Refresh close to departure and at least daily during passage planning. Never pretend to predict rain windows 10 days ahead from climatology.

## Documentation status

Starting points only. Cross-check all inherited itinerary claims and coordinates; many were approximate or conflicting. Each island page starts with a verification register and clearly marks unconfirmed lodging. GPS charted routes and formal passage waypoints have not been validated.

## Verification entries · 2026-12-29

- [NWS San Juan coastal waters forecast](https://forecast.weather.gov/product.php?issuedby=SJU&product=CWF&site=SJU), issuance 16:03 AST Dec 29, valid through Jan 3; snapshot in overview, later dates pending.
- [St. Croix Marine Center short-term mooring rate](https://stcroixmarinecenter.com/moorings/), [dockage](https://stcroixmarinecenter.com/dockage/), [contact](https://stcroixmarinecenter.com/contact/): advertised rate, water hookup and phone/VHF verified online; availability and diesel unconfirmed.
- [NPS St John](https://www.nps.gov/viis/planyourvisit/quick-mooring-information.htm), [Buck Island policies](https://www.nps.gov/buis/learn/management/lawsandpolicies.htm): verify current closures and permissions.
- [Noonsite Vieques docking](https://www.noonsite.com/place/puerto-rico/spanish-virgin-islands/vieques/view/docking/) (report dated 2020): historical report of no public moorings; not proof of present conditions.
- [Esri attribution](https://support.esri.com/en-us/knowledge-base/what-is-the-correct-way-to-cite-an-arcgis-online-basemap-000012040), [OSM tile usage](https://operations.osmfoundation.org/policies/tiles/). External services are subject to terms and availability; layer errors displayed. Do not cache/download without permission.

All chart coordinates inherited from the initial schematic plan remain approximate geographic references, not surveyed or safe waypoints. Add future building, contour and high-resolution depth datasets as independently sourced layers with license, datum, resolution, and current-service verification.

## Deployment and additional verification · 2026-12-29

GitHub Pages source set to GitHub Actions and first deployment succeeded (run 52647868401, commit 3bb93c6106b8e73bce6301dbc5f2c3a6051f71c4); site opened successfully. At overview zoom checked street, Esri satellite, NOAA chart and GEBCO tiles loaded. NOAA chart imagery and GEBCO relief remain NOT for navigation. Build-generated moon/sun table verified visually; independent USNO cross-check still outstanding.

- [Waypoints base info](https://waypoints.com/destinations/us-virgin-islands/usvi-base-information/) office/hours/address and transfer guidance.
- [Crown Bay Marina](https://crownbay.com/) fuel dock, contact, published reference location; [Waterway Guide](https://www.waterwayguide.com/marina/crown-bay-marina-vi) water/diesel/pumpout candidate. Verify actual hours and approach with Waypoints.
- [Current St Croix Marine Center](https://stcroixmarine.com/slips-moorings/) nine moorings, fuel times, fees, reservation process; [Green Cay](https://tamarindreefstx.com/marina) alternate fuel/berth.
- [NPS fees](https://www.nps.gov/viis/planyourvisit/fees.htm) overnight mooring $26.
- [The Mill](https://www.visitusvi.com/listing/st-croix/127/the-mill-boardwalk-bar-brick-oven-pizza/), [Bananas](https://www.bananasvqs.com/), [Mamacita's](https://www.eatatmamacitas.com/), [Dinghy Dock](https://www.discoverpuertorico.com/profile/dinghy-dock/2458) dinner candidates; website listings checked Dec 29; holiday operation and exact dinghy access unconfirmed. Restaurant markers represent approximate waterfront area unless individually geocoded.

## Waypoints guide integration · 2026-12-29

- Original: [Waypoints Yacht Charters — Cruising Guide to the Spanish Virgin Islands, Baard Johansen, February 2022](../docs/waypoints-svi-cruising-guide-2022.pdf); supplied by crew owner, publicly hosted at owner's request. 48 PDF pages, 8,093,182 bytes, SHA-256 `776476510bb78d81dd40aebfa6c8560422012d16aed01f0fb042d3d02f71f312`, Git blob `8e68b486d6e9a8e2c31271d7a6a36b3b4131da84`. Copyright holder retains rights; no independent redistribution license established. Historical guide, not navigation or present authorization. Summaries in [guide notes](../docs/cruising-guide.md) and island pages. Root AGENTS.md requires reading full PDF before changes.
- Official verification leads: [DRNA 8809](https://www.drna.pr.gov/reglamentos-es/reglamento-8809-reglamento-de-arrecifes-de-coral/), [2024 DRNA training p.39](https://www.drna.pr.gov/wp-content/uploads/2024/10/TALLER-REGLAMENTO-CR-8809-ACADEMIA.pdf#page=39), [Navy Vieques safety map Aug 2025](https://www.navfac.navy.mil/Portals/68/Documents/Business-Lines/Environmental/Environmental-Restoration/NAVFAC-Atlantic/Vieques/RAB/2025/Vieques_RAB_Poster_Handouts_2025Aug.pdf#page=5), [USFWS Culebra refuge](https://www.fws.gov/locations/culebra-national-wildlife-refuge), [CBP ROAM](https://www.cbp.gov/travel/pleasure-boats-private-flyers/pleasure-boat-overview/roam), [NOAA ENC](https://nauticalcharts.noaa.gov/charts/noaa-enc.html). Check most recent local notices and charter permission; no implied permission from these links.
- New map points use cited USGS GNIS, NOAA tide-station locality or open geographic listings (Mapcarta/OSM/GeoNames; OSM © contributors under ODbL, place coordinates only), Waze Plus Code for Milka, and historical guide descriptions. Locations are approximate, not legal anchoring spots, exact buoys, clearance, safety-zone boundaries or navigation instructions. Source URLs stored per feature.
- Keep historical contact leads separate from current third-party directory listings and direct operator confirmations. The rental contact is in guide p.37; confirm with Waypoints instead of treating dated personal phone as a current business number. No private records in repo.
