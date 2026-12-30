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
  function weather(map,node,island,control){
 const box=document.createElement('section');box.className='wx';node.before(box);
 box.innerHTML='<div class="wxbar"><button aria-pressed="false">Weather</button><button aria-label="Previous day">‹</button><select aria-label="Date AST"></select><button aria-label="Next day">›</button><select aria-label="Forecast period"><option value="days">Day</option><option value="nights">Night</option></select><button>Full screen</button><a>Marine details</a></div><small aria-live="polite"></small>';
 const [toggle,prev,next,full]=box.querySelectorAll('button'),[date,period]=box.querySelectorAll('select'),status=box.querySelector('small');
 box.querySelector('a').href=new URL('marine/',root);
 const opts=document.createElement('div'),info=document.createElement('div');opts.className='wxopts';info.className='wxinfo';box.append(opts,node,info);
 for(let i=0;i<12;i++){const s=new Date(Date.UTC(2026,11,30+i)).toISOString().slice(0,10);date.add(new Option(s,s))}
 const now=new Date(Date.now()-14400000).toISOString().slice(0,10);date.value=now<'2026-12-30'?'2026-12-30':now>'2027-01-10'?'2027-01-10':now;
 const pins=L.layerGroup().addTo(map),layers={},zones={'716':[18.56,-65.14],'726':[18.2,-65.23],'733':[17.79,-65.03],'723':[18.04,-64.5]},ids=island==='overview'?Object.keys(zones):island==='st-croix'?['733','723']:island==='vieques'?['726']:['726','716'];
 const tideCache=new Map();let data,failed=false,batch=false;
 const active=k=>map.hasLayer(layers[k]);
 function line(s){const p=document.createElement('div');p.textContent=s;info.append(p);return p}
 function render(){
 if(batch)return;
 pins.clearLayers();info.replaceChildren();const on=Object.keys(layers).some(active);
 toggle.setAttribute('aria-pressed',String(on));opts.hidden=info.hidden=!on;
 prev.disabled=date.selectedIndex===0;next.disabled=date.selectedIndex===11;
 const rows=data?.[period.value]?.[date.value];
 status.textContent='AST · '+(failed?'Forecast unavailable':!data?'Loading…':(Date.now()-Date.parse(data.issued)>43200000?'Older bulletin · ':'')+'NWS '+data.issued.slice(0,16).replace('T',' ')+' AST'+(rows?'':' · Forecast pending'));
 if(!on)return;
 line('Regional forecast · arrows point downwind · G = gusts · ( ) = occasional seas');
 for(const z of ids){
 const [wind,seas,wave,note]=(rows?.[z]||'').split('|'),parts=[];
 const arrow=({N:'↓',NE:'↙',E:'←',SE:'↖',S:'↑',SW:'↗',W:'→',NW:'↘'})[wind.split(' ')[0]]||'';
 if(active('Wind')&&wind)parts.push(arrow+' '+wind+' kt');
 if(active('Seas')&&seas)parts.push(seas+' ft');
 if(active('Wave components'))parts.push(wave?wave.replace(/(\d+)\/(\d+)/g,'$1 ft @ $2 s'):'Components unavailable');
 if(active('Showers')&&/shower|rain|storm/i.test(note||''))parts.push(note);
 const warning=/advisory|warning|watch/i.test(note||'')&&active('Warnings');
 if(warning&&!parts.includes(note))parts.push(note);
 if(!rows?.[z])parts.splice(0,parts.length,'Forecast pending');
 if(!parts.length)continue;
 const txt='AMZ'+z+' · '+parts.join(' · ');const row=line(txt);if(warning)row.style.color='#9c3106';
 if(island==='overview'&&rows?.[z]){
 const tag=document.createElement('div');tag.className='wxpin'+(warning?' wxwarn':'');tag.textContent='AMZ'+z+' '+(warning?'⚠ ':'')+parts.slice(0,map.getZoom()>9?3:2).join(' · ');
 L.marker(zones[z],{icon:L.divIcon({className:'',html:tag,iconSize:[115,42]})}).bindPopup(row.cloneNode(true)).addTo(pins)
 }}
 if(active('Warnings')){const a=document.createElement('a');a.href='https://www.weather.gov/sju/marine';a.textContent='Check active NWS warnings and zone boundaries';info.append(a)}
 if(active('Currents'))line(data?.currents?.[date.value]?.[period.value]?.[island]||'Current set and drift unavailable for this view. See Marine details for observation links.');
 if(active('Tides')){
 line('Daily NOAA predictions · AST · ft above MLLW · H high, L low');
 if(island==='culebra')line('No local tide station configured for Culebra.');
 for(const [key,id,name] of [['st-thomas','9751639','Charlotte Amalie'],['st-john','9751472','Cruz Bay'],['st-croix','9751364','Christiansted'],['vieques','9752695','Esperanza']]){
 if(island!=='overview'&&island!==key)continue;
 const dt=date.value.replaceAll('-',''),k=id+dt,p=line(name+' · Loading…');
 if(!tideCache.has(k))tideCache.set(k,fetch('https://api.tidesandcurrents.noaa.gov/api/prod/datagetter?product=predictions&application=Salacia&datum=MLLW&interval=hilo&time_zone=lst&units=english&format=json&station='+id+'&begin_date='+dt+'&end_date='+dt,{signal:AbortSignal.timeout(10000)}).then(r=>r.json()).then(j=>j.predictions.map(t=>t.t.slice(11,16)+' '+t.type+' '+t.v+' ft').join(' · ')).catch(()=>{tideCache.delete(k);return ''}));
 tideCache.get(k).then(s=>p.textContent=name+' · '+(s||'Unavailable'))
 }}
 }
 for(const k of ['Wind','Seas','Wave components','Showers','Warnings','Tides','Currents']){
 const l=layers[k]=L.layerGroup(),label=document.createElement('label'),check=document.createElement('input');check.type='checkbox';label.append(check,' '+k);opts.append(label);control.addOverlay(l,'Weather · '+k);
 check.onchange=()=>check.checked?map.addLayer(l):map.removeLayer(l);l.on('add remove',()=>{check.checked=active(k);render()})
 }
 toggle.onclick=()=>{const enable=!Object.keys(layers).some(active);batch=true;for(const k of Object.keys(layers))enable?map.addLayer(layers[k]):map.removeLayer(layers[k]);batch=false;render()};
 prev.onclick=()=>{date.selectedIndex--;render()};next.onclick=()=>{date.selectedIndex++;render()};date.onchange=period.onchange=render;map.on('zoomend',render);
 full.onclick=()=>{full.textContent=box.classList.toggle('wxfull')?'Exit full screen':'Full screen';map.invalidateSize()};document.addEventListener('keydown',e=>{if(e.key==='Escape'&&box.classList.contains('wxfull'))full.click()});
 if(island==='overview')toggle.click();else render();
 fetch(new URL('data/marine.json',root),{cache:'no-store'}).then(r=>r.json()).then(j=>data=j).catch(()=>failed=true).finally(render)
}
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
      status.onAdd=()=>{const n=L.DomUtil.create("div","map-note");n.textContent="Planning map only · approximate locations · not for navigation. Schematic island order only.";return n;};
      status.addTo(map);
      const note=status.getContainer();
      const setNote=(msg)=>{note.textContent=msg;};
      for(const [label,layer] of Object.entries({"Street":street,"Satellite":satellite,"NOAA nautical chart":chart,"Depths (GEBCO relief)":bathy})){
        layer.on("tileerror",()=>{if(map.hasLayer(layer))setNote(label+" tiles unavailable or restricted. Switch layers; use official onboard charts.");});
        layer.on("load",()=>{if(map.hasLayer(layer))setNote("Planning map only · approximate locations · not for navigation. Schematic island order only.");});
      }
      street.addTo(map);
      const labels={marina:"Marinas / fuel & water",mooring:"Mooring candidates",anchorage:"Anchorage candidates",snorkel:"Snorkeling",restaurant:"Dining",activity:"Activities",fuel:"Fuel",water:"Water",hazard:"Hazards / OFF LIMITS",provisioning:"Provisioning / shore services"};
      for(const [key,group] of Object.entries(groups))services[labels[key]||key]=group;
      if(overview){services["Planned island loop"]=routeLayer;routeLayer.addTo(map);}
      const selector=L.control.layers({"Street":street,"Satellite":satellite,"Nautical chart (NOAA)":chart,"Depths (GEBCO)":bathy},services,{collapsed:true}).addTo(map);
      const bounds = L.latLngBounds([]);
      if(overview) {
        L.geoJSON(routes, {style:{color:"#cc4c2c",weight:3,opacity:0.8,dashArray:"7 7"}})
          .bindPopup("Schematic island order only. <strong>NOT a safe navigational route.</strong>")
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
      weather(map,node,island,selector);
      // Rebuild after Material for MkDocs instant navigation as necessary.
      setTimeout(()=>map.invalidateSize(),200);
    });
  }
  if (document.readyState==="loading") document.addEventListener("DOMContentLoaded",renderMaps);
  else renderMaps();
  if(window.document$ && typeof window.document$.subscribe==="function") window.document$.subscribe(renderMaps);
})();
