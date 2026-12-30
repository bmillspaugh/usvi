"""Derive illustrative local ephemeris from versioned approximate overnight locations."""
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

rows = ["| Date | Sunrise | Sunset | Moon phase at noon (illuminated) | Moonrise | Moonset |",
        "|---|---|---|---|---|---|"]
route_file = Path("docs/data/route.geojson")
routes = json.loads(route_file.read_text())
gates = {}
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
    cells = [loc["date"]+" · "+loc["port"], fmt(obs,sun,"next_rising",midnight,day), fmt(obs,sun,"next_setting",midnight,day), f"{phase} ({percent:.0f}%)", fmt(obs,moon,"next_rising",midnight,day), fmt(obs,moon,"next_setting",midnight,day)]
    rows.append("| " + " | ".join(cells) + " |")
p = Path("docs/index.md")
s = p.read_text()
for feature in routes["features"]:
    leg = feature["properties"]
    old = leg["gate"]
    leg["gate"] = gates[leg["date"]]
    label = dt.date.fromisoformat(leg["date"]).strftime("%b %-d")
    prefix = "| "+label+" | "+leg["name"]+" | "
    assert s.count(prefix)==1
    s = "\n".join(line.replace(f"Waypoints > 7:{old:02d}",f"Waypoints > 7:{leg['gate']:02d}") if line.startswith(prefix) else line for line in s.split("\n"))
route_file.write_text(json.dumps(routes,ensure_ascii=False,indent=2)+"\n")
marker = "<!-- ASTRONOMY_TABLE -->"
assert s.count(marker) == 1, "Expected exactly one ephemeris marker"
p.write_text(s.replace(marker, "\n".join(rows) + "\n\n— = no event on that local calendar day. Calculated with PyEphem; independently cross-check against USNO."))
print("\n".join(rows))
