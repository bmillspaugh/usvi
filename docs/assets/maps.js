/* Salacia trip maps: geographic editorial references, NOT navigation charts. */
(function () {
  "use strict";
  const pageRoot = new URL(".", new URL(document.currentScript.src, location.href));
  const root = new URL("../", pageRoot);
  const dataUrl = (path) => new URL(path, root).href;
  const islandPages = {
    "st-thomas": "islands/st-thomas/",
    "st-john": "islands/st-john/",
    "st-croix": "islands/st-croix/",
    "vieques": "islands/vieques/",
    "culebra": "islands/culebra/"
  };
  const categoryColor = {
    mooring:"#147d71", marina:"#0d5598", anchorage:"#8b5cba",
    snorkel:"#bd6e18", restaurant:"#9b3754", activity:"#607488"
  };
  async function renderMaps() {
    if (!window.L) return;
    const placeholders = document.querySelectorAll(".trip-map");
    if (!placeholders.length) return;
    let points, routes;
    try {
      const responses = await Promise.all([
        fetch(dataUrl("data/places.geojson")),
        fetch(dataUrl("data/route.geojson"))
      ]);
      if (responses.some(r => !r.ok)) throw Error("map data request failed");
      [points, routes] = await Promise.all(responses.map(r => r.json()));
    } catch(err) {
      placeholders.forEach(n => n.textContent="Map data unavailable; numbered place list below is still accessible.");
      return;
    }
    placeholders.forEach(node => {
      if (node._leaflet_id) return;
      const island = node.getAttribute("data-map");
      const overview = island==="overview";
      const items = points.features.filter(f=> overview || f.properties.island===island);
      const map = L.map(node, {scrollWheelZoom:false, tap:false});
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
        maxZoom:18
      }).addTo(map);
      const bounds = L.latLngBounds([]);
      if(overview) {
        L.geoJSON(routes, {style:{color:"#cc4c2c",weight:3,opacity:0.8,dashArray:"7 7"}})
          .bindPopup("Schematic island order only. <strong>NOT a safe navigational route.</strong>")
          .addTo(map);
      }
      items.forEach((feature,index) => {
        const p=feature.properties, xy=feature.geometry.coordinates;
        const destination=new URL(islandPages[p.island],root).href;
        const pin=L.divIcon({className:"",html:'<div class="map-pin" style="background:'+ (categoryColor[p.category]||"#0c6076") +'">'+(overview?'•':index+1)+'</div>',iconSize:[28,28],iconAnchor:[14,14]});
        const marker=L.marker([xy[1],xy[0]],{icon:pin}).addTo(map);
        const popup=document.createElement("div");
        const strong=document.createElement("strong");
        strong.textContent=(overview?'':(index+1)+". ")+p.name;
        popup.appendChild(strong);
        const body=document.createElement("p");
        body.textContent=p.description+" · Approximate place marker (not mooring position).";
        popup.appendChild(body);
        const a=document.createElement("a");
        a.href=destination;
        a.textContent="Island details";
        popup.appendChild(a);
        if(p.url){const link=document.createElement("a");link.href=p.url;link.target="_blank";link.rel="noopener noreferrer";link.textContent=" · Source";popup.appendChild(link);}
        marker.bindPopup(popup);
        bounds.extend([xy[1],xy[0]]);
      });
      if(bounds.isValid()) map.fitBounds(bounds.pad(0.11),{maxZoom:overview?9:13});
      L.control({position:"bottomleft"}).onAdd=() => {
        const n=L.DomUtil.create("div","map-note");
        n.textContent="Planning map only · approximate locations · not for navigation. Dotted line is schematic.";
        return n;
      };
      // Rebuild after Material for MkDocs instant navigation as necessary.
      setTimeout(()=>map.invalidateSize(),200);
    });
  }
  if (document.readyState==="loading") document.addEventListener("DOMContentLoaded",renderMaps);
  else renderMaps();
  if(window.document$ && typeof window.document$.subscribe==="function") window.document$.subscribe(renderMaps);
})();
