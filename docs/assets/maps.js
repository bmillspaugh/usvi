/* Salacia trip maps: geographic editorial references, NOT navigation charts. */
(function () {
  "use strict";
  const pageRoot = new URL(".", new URL(document.currentScript.src, location.href));
  const root = new URL("../", pageRoot);
  const dataUrl = (path) => { const url=new URL(path,root); url.searchParams.set("v","2026-12-29-r3"); return url.href; };
  const islandPages = {
    "st-thomas": "islands/st-thomas/",
    "st-john": "islands/st-john/",
    "st-croix": "islands/st-croix/",
    "vieques": "islands/vieques/",
    "culebra": "islands/culebra/"
  };
  const categoryColor = {
    mooring:"#147d71", marina:"#0d5598", anchorage:"#8b5cba",
    snorkel:"#bd6e18", restaurant:"#9b3754", activity:"#607488", hazard:"#b91c1c", provisioning:"#346d32"
  };
  async function renderMaps() {
    if (!window.L) return;
    const placeholders = document.querySelectorAll(".trip-map");
    if (!placeholders.length) return;
    let points, routes;
    try {
      const responses = await Promise.all([
        fetch(dataUrl("data/places.geojson"),{cache:"no-store"}),
        fetch(dataUrl("data/route.geojson"),{cache:"no-store"})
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
      const street=L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>', maxZoom:19
      });
      const satellite=L.tileLayer("https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
        attribution:'<a href="https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9">Esri World Imagery</a> · Esri, Vantor, Earthstar Geographics and GIS User Community', maxZoom:19
      });
      const chartURL="https://gis.charttools.noaa.gov/arcgis/rest/services/MCS/NOAAChartDisplay/MapServer/exts/MaritimeChartService/WMSServer";
      const chart=L.tileLayer.wms(chartURL,{layers:"0,1,2,3,4,5,6,7,8,9,10,11,12",format:"image/png",version:"1.1.1",attribution:'<a href="https://nauticalcharts.noaa.gov/">NOAA Chart Display Service</a> · NOT FOR NAVIGATION',maxZoom:19});
      const bathy=L.tileLayer.wms("https://wms.gebco.net/mapserv?",{layers:"gebco_latest_2",format:"image/jpeg",version:"1.3.0",attribution:'<a href="https://www.gebco.net/">GEBCO global grid</a> · coarse bathymetry, not for navigation',maxNativeZoom:12,maxZoom:19});
      const services={};
      const routeLayer=L.layerGroup();
      const groups={};
      items.forEach(f=>{const k=f.properties.category;if(!groups[k])groups[k]=L.layerGroup().addTo(map);});
      const status=L.control({position:"bottomleft"});
      status.onAdd=()=>{const n=L.DomUtil.create("div","map-note");n.textContent="Planning map only · approximate locations · not for navigation. Proposed loop only. St. Croix excluded under published terms.";return n;};
      status.addTo(map);
      const note=status.getContainer();
      const setNote=(msg)=>{note.textContent=msg;};
      for(const [label,layer] of Object.entries({"Street":street,"Satellite":satellite,"NOAA nautical chart":chart,"Depths (GEBCO relief)":bathy})){
        layer.on("tileerror",()=>{if(map.hasLayer(layer))setNote(label+" tiles unavailable or restricted. Switch layers; use official onboard charts.");});
        layer.on("load",()=>{if(map.hasLayer(layer))setNote("Planning map only · approximate locations · not for navigation. Proposed loop only. St. Croix excluded under published terms.");});
      }
      street.addTo(map);
      const labels={marina:"Marinas / fuel & water",mooring:"Mooring candidates",anchorage:"Anchorage candidates",snorkel:"Snorkeling",restaurant:"Dining",activity:"Activities",fuel:"Fuel",water:"Water",hazard:"Hazards / OFF LIMITS",provisioning:"Provisioning / shore services"};
      for(const [key,group] of Object.entries(groups))services[labels[key]||key]=group;
      if(overview){services["Original proposal · St. Croix excluded"]=routeLayer;routeLayer.addTo(map);}
      L.control.layers({"Street":street,"Satellite":satellite,"Nautical chart (NOAA)":chart,"Depths (GEBCO)":bathy},services,{collapsed:true}).addTo(map);
      const bounds = L.latLngBounds([]);
      if(overview) {
        L.geoJSON(routes, {style:{color:"#cc4c2c",weight:3,opacity:0.8,dashArray:"7 7"}})
          .bindPopup("St. Croix requires a written exception. <strong>NOT a safe navigational route.</strong>")
          .addTo(routeLayer);
      }
      items.forEach((feature,index) => {
        const p=feature.properties, xy=feature.geometry.coordinates;
        const destination=new URL(islandPages[p.island],root).href;
        const pin=L.divIcon({className:"",html:'<div class="map-pin" style="background:'+ (categoryColor[p.category]||"#0c6076") +'">'+(overview?'•':p.number||index+1)+'</div>',iconSize:[28,28],iconAnchor:[14,14]});
        const marker=L.marker([xy[1],xy[0]],{icon:pin}).addTo(groups[p.category]);
        const popup=document.createElement("div");
        const strong=document.createElement("strong");
        strong.textContent=(overview?'':(p.number||index+1)+". ")+p.name;
        popup.appendChild(strong);
        const body=document.createElement("p");
        body.textContent=p.description+" · Approximate place marker (not mooring position): "+xy[1].toFixed(3)+", "+xy[0].toFixed(3)+" (WGS84).";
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
      // Rebuild after Material for MkDocs instant navigation as necessary.
      setTimeout(()=>map.invalidateSize(),200);
    });
  }
  if (document.readyState==="loading") document.addEventListener("DOMContentLoaded",renderMaps);
  else renderMaps();
  if(window.document$ && typeof window.document$.subscribe==="function") window.document$.subscribe(renderMaps);
})();
