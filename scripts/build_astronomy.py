"""Derive illustrative local ephemeris from versioned approximate departure and arrival locations."""
import json
import datetime as dt
from pathlib import Path
import ephem

AST = dt.timezone(dt.timedelta(hours=-4))
locs = json.loads(Path("docs/data/astronomy-locations.json").read_text())

def fmt(observer, body, method, start, end):
    try:
        event = getattr(observer, method)(body, start=ephem.Date(start))
    except (ephem.AlwaysUpError, ephem.NeverUpError):
        return "—"
    local = event.datetime().replace(tzinfo=dt.timezone.utc).astimezone(AST)
    return local.strftime("%H:%M") if local.date() == end else "—"

rows = ["| Date | Sunrise | Destination sunset | Moon phase at noon (illuminated) | Moonrise | Moonset |",
        "|---|---|---|---|---|---|"]
route_file = Path("docs/data/route.geojson")
routes = json.loads(route_file.read_text())
gates = {}
points = {f['properties']['id']: f['geometry']['coordinates'] for f in json.loads(Path("docs/data/places.geojson").read_text())['features']}
legs = {f['properties']['date']:f['properties'] for f in routes['features']}
cutoffs = {}
for loc in locs:
    day = dt.date.fromisoformat(loc["date"])
    midnight = dt.datetime.combine(day, dt.time(), tzinfo=AST).astimezone(dt.timezone.utc).replace(tzinfo=None)
    noon = midnight + dt.timedelta(hours=12)
    obs = ephem.Observer()
    obs.lat, obs.lon = str(loc["lat"]), str(loc["lon"])
    obs.elevation = 0
    obs.pressure = 0
    obs.horizon = "-0:34"
    sun, moon = ephem.Sun(), ephem.Moon()
    moon.compute(ephem.Date(noon))
    percent = float(moon.phase)
    # Classify by position in lunar cycle, using local noon and nearby quarters.
    n = ephem.Date(noon)
    if ephem.previous_new_moon(n) > ephem.previous_full_moon(n):
        phase = "Waxing crescent" if percent < 50 else "Waxing gibbous"
    else:
        phase = "Waning gibbous" if percent > 50 else "Waning crescent"
    for label, fn in [("New moon", ephem.next_new_moon),("First quarter", ephem.next_first_quarter_moon),("Full moon", ephem.next_full_moon),("Last quarter", ephem.next_last_quarter_moon)]:
        event = fn(ephem.Date(midnight) - 0.00001).datetime().replace(tzinfo=dt.timezone.utc).astimezone(AST)
        if event.date() == day:
            phase = label
    rise = obs.next_rising(sun,start=ephem.Date(midnight)).datetime().replace(tzinfo=dt.timezone.utc).astimezone(AST)
    gate = (rise + dt.timedelta(hours=1,seconds=59,microseconds=999999)).replace(second=0,microsecond=0)
    assert gate.hour == 7
    gates[loc["date"]] = gate.minute
    leg = legs[loc["date"]]
    lon, lat = points[leg["ids"][-1]]
    dest = ephem.Observer()
    dest.lon, dest.lat = str(lon), str(lat)
    dest.pressure, dest.horizon = 0, "-0:34"
    sunset = dest.next_setting(sun,start=ephem.Date(midnight)).datetime().replace(tzinfo=dt.timezone.utc).astimezone(AST)
    assert sunset.date() == day
    cutoffs[loc["date"]] = sunset.hour*60 + sunset.minute - 60
    cells = [leg["label"]+" · "+loc["port"], fmt(obs,sun,"next_rising",midnight,day), sunset.strftime("%H:%M")+" · "+leg["name"].split(" → ")[-1], f"{phase} ({percent:.0f}%)", fmt(obs,moon,"next_rising",midnight,day), fmt(obs,moon,"next_setting",midnight,day)]
    rows.append("| " + " | ".join(cells) + " |")
p = Path("docs/index.md")
s = p.read_text()
for feature in routes["features"]:
    leg = feature["properties"]
    old = leg["gate"]
    leg["gate"] = gates[leg["date"]]
    def clock(minutes):
        return f"{minutes//60%12 or 12}:{minutes%60:02d} PM"
    original = clock(leg["cutoff"])
    leg["cutoff"] = cutoffs[leg["date"]]
    prefix = "| "+leg["label"]+" | "
    assert s.count(prefix) >= 2
    s = "\n".join(line.replace(f"(>7:{old:02d}",f"(>7:{leg['gate']:02d}").replace("(<"+original+")","(<"+clock(leg["cutoff"])+")") if line.startswith(prefix) and "(>7:" in line else line for line in s.split("\n"))
    assert "(<"+clock(leg["cutoff"])+")" in next(line for line in s.splitlines() if line.startswith(prefix))
route_file.write_text(json.dumps(routes,ensure_ascii=False,indent=2)+"\n")
marker = "<!-- ASTRONOMY_TABLE -->"
assert s.count(marker) == 1, "Expected exactly one ephemeris marker"
p.write_text(s.replace(marker, "\n".join(rows) + "\n\n— = no event on that local calendar day. Calculated with PyEphem; independently cross-check against USNO."))
print("\n".join(rows))
