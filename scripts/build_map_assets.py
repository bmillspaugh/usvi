"""Fingerprint client assets during build so deployed HTML always references matching GeoJSON."""
from pathlib import Path
from hashlib import sha256
import json
import re

docs = Path("docs")
js = docs / "assets/maps.js"
config = Path("mkdocs.yml")
source = js.read_text()
# Ensure marker IDs, numbering and page entries correspond, then version data URLs.
places = json.loads((docs / "data/places.geojson").read_text())
ids = set()
for f in places["features"]:
    p = f["properties"]
    assert p["id"] not in ids, f"duplicate ID: {p['id']}"
    ids.add(p["id"])
for island in sorted({f["properties"]["island"] for f in places["features"]}):
    nums = sorted(f["properties"]["number"] for f in places["features"] if f["properties"]["island"] == island)
    page = (docs / f"islands/{island}.md").read_text()
    headings = [int(x) for x in re.findall(r"^### (\d+)\.", page, re.M)]
    assert nums == headings == list(range(1,len(nums)+1)), f"Map/list mismatch: {island} {nums} {headings}"
    print(f"{island}: {len(nums)} map/list places")
for name in ("places", "route"):
    old = docs / f"data/{name}.geojson"
    data = old.read_bytes()
    digest = sha256(data).hexdigest()[:12]
    new = old.with_name(f"{name}.{digest}.geojson")
    new.write_bytes(data)
    source = source.replace(f"data/{name}.geojson", f"data/{new.name}")
digest = sha256(source.encode()).hexdigest()[:12]
versioned = js.with_name(f"maps.{digest}.js")
versioned.write_text(source)
yaml = config.read_text()
assert yaml.count("  - assets/maps.js") == 1
config.write_text(yaml.replace("  - assets/maps.js", f"  - assets/{versioned.name}"))
print(f"Build map client: {versioned.name}")

css = docs / "assets/maps.css"
style = css.with_name("maps." + sha256(css.read_bytes()).hexdigest()[:12] + ".css")
style.write_bytes(css.read_bytes())
config.write_text(config.read_text().replace("  - assets/maps.css", "  - assets/" + style.name))

marine = docs / "assets/marine.js"
client = marine.with_name("marine." + sha256(marine.read_bytes()).hexdigest()[:12] + ".js")
client.write_bytes(marine.read_bytes())
config.write_text(config.read_text().replace("  - assets/marine.js", "  - assets/" + client.name))
