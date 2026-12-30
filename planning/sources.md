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


**The charterer confirms Waypoints approved Salacia for St. Croix, Vieques and Culebra.** Keep the trip-specific approval aboard privately because [standard terms](https://waypoints.com/terms/) exclude St. Croix. Waypoints approved both skippers and Sat Jan 9 away from base, per crew. Keep the approvals and current off-limits list aboard. Cruising starts one hour after sunrise and ends one hour before sunset under those terms. Check the local [daily times](https://bmillspaugh.github.io/usvi/#daily-sunrise-sunset-and-lunar-timing) before moving. Morning checkout approval alone does not change cruising hours.

## December 29, 2026 review of Culebra

- **Dakity and Almodóvar.** [BoatMap’s October Dakity listing](https://boatmap.app/en/place/ensenada-dakity) describes over 20 buoys across the area. The guide counted nine northern balls in 2019. These counts cover different areas. [DRNA’s February 2026 maintenance solicitation](https://www.drna.pr.gov/wp-content/uploads/2026/02/RFP_BIG_Tier1_mooring_Culebra.pdf) covers repair and replacement work. It provides no completion certificate for individual buoys. Neither source clears the southern field or establishes a rental. [Almodóvar’s November listing](https://boatmap.app/en/place/bahia-de-almodovar) still flags a narrow approach in good light and no fuel dock.
- **Public buoys.** [DRNA guidance, slides 39–40](https://www.drna.pr.gov/wp-content/uploads/2024/10/TALLER-REGLAMENTO-CR-8809-ACADEMIA.pdf#page=39) sets a 60 ft maximum and generally limits use to eight consecutive hours, with specific exceptions. It prohibits use during atmospheric disturbances. Verify designation, posted limits and condition. A 47 ft model name alone cannot establish buoy suitability. Plan a separate lawful overnight unless the specific buoy is expressly eligible.
- **Culebrita.** [US Fish and Wildlife Service brochure](https://www.fws.gov/sites/default/files/documents/2024-11/culebra-nwr-brochure-with-qr-code-final.pdf) lists the lighthouse as closed. Leave the building off the excursion. Confirm open trails before landing. [Tortuga reports](https://boatmap.app/en/place/bahia-tortuga) and [sailors’ discussion](https://www.reddit.com/r/SailboatCruising/comments/1dser3m) describe busy powerboat periods. Skip snorkeling if traffic, breaking swell or tender recovery looks unsafe. Treat buoys as day use.
- **Dewey.** [March 2026 visitor report](https://www.reddit.com/r/PuertoRicoTravel/comments/1rsqxnx) supports walking between Milka, Dinghy Dock, Zaco’s and Mamacita’s. Call ahead for Three Kings Day. Keep dinner aboard available if the dinghy landing or holiday service falls through.

## December 29, 2026 review of Vieques

- **Esperanza rentals remain unresolved.** [BoatMap’s October 2026 listing](https://boatmap.app/en/place/esperanza) describes about 15 buoys of mixed paid and private use. This is consistent with some paid moorings but does not validate six rentals, the historic $25 fee, the manager or availability. [Cruiser forum discussion](https://www.traveltalkonline.com/ubbthreads.php/topics/296223/svi-please-help-us-to-enjoy-vieques.html) also treats rental availability as conditional. Ask the base to identify the operator and confirm date, load rating, permission, price and pickup procedure before departure. Carry independent fuel and water. Lock the tender and outboard even during dinner.
- **Unsafe fallback advice.** The same forum suggests eastern Ensenada Honda in southerlies. Reject that suggestion for Salacia. Guide p. 35 excludes the entire bay. Review the [Navy safety-zone map](https://www.navfac.navy.mil/Portals/68/Documents/Business-Lines/Environmental/Environmental-Restoration/NAVFAC-Atlantic/Vieques/RAB/2025/Vieques_RAB_Poster_Handouts_2025Aug.pdf#page=5) and latest notices for additional restrictions. No current clearance for Chiva or eastern waters has been established here.
- **Dinner.** [El Quenepo’s 2026–27 reservations page](https://www.elquenepovieques.com/reservations) resolves [seasonal closure reports](https://www.reddit.com/r/vieques/comments/1vq390t). Its winter service generally runs Tuesday through Saturday, with holiday exceptions. Skip Sunday Jan 3 and assume Monday Jan 4 is unavailable unless the restaurant confirms a holiday exception at 787-741-1215. Keep Bananas or dinner aboard as alternatives.

## Organizer update · Dec 29, 2026

Private email and USVI 2027.docx summarized in [sanitized Word edition](../docs/crew-plan.docx). Never publish the original email, access codes, private contacts, passenger assignments or suspected dietary conditions. The [overview](../docs/index.md), [flight schedules](../docs/flights.md), [menus](../docs/meals.md) and island pages link to evidence and unresolved discrepancies. Prices marked budget are estimates.

Guide pp. 4–8, 21–22, 30–32, 35–42 checked against the proposal. Keep schematic island order unchanged. Dining references reuse existing boardwalk and Malecón locality coordinates with small display offsets, never exact premises. No ticket, live availability, signed waiver, current chart clearance, operating order or permission inferred from public material.

## Passage scenarios and flights · Dec 29

Map legs use existing approximate place IDs. Only distances in the daily table are intended for time budgeting. Measure the actual authorized course on current charts. Rough lower bounds from endpoint separation are 11.2, 36.8, 9.8 round trip, 48.8, 15.9, 1.4, 30.9, 2.6 round trip, 12.3 and 1.7 NM respectively, excluding the unassigned Jan 4 loop. Allowances are judgment calls, particularly uncertain around islands. Guide pp. 7–8 give 24 NM Esperanza to Dewey and 34 NM Ensenada Honda to Francis. The chart display omits NOAA WMS 4 and 10 for traffic and information leaders while retaining 6 for lights and aids.

Departure gates calculated from local PyEphem sunrise rounded up in the Pages build. Adjust departure position, day notes, ETA, backup and map data together when plans change. Do not infer speed from water level. Flight sources and schedule conflicts are on the flights page.

## Map and timing review · Dec 29

Street imagery uses Esri World Street Map. Administrative and protected-area outlines on the prior Street tiles were not route lines. Check official boundaries separately. The Pages build calculates sunrise at departure and sunset at the last place ID for each trip day. Sunset minus one hour is rounded down. See the St. Croix page for conflicting NPS anchoring language and the 42 ft lagoon maximum.
