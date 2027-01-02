window.salaciaForecast=function(raw,current,enabled=()=>true){
 const [wind='',sea='',wave='',note='']=(raw||'').split('|');
 const dirs=['N','NE','E','SE','S','SW','W','NW'];
 function arrow(s,to=false){let i=dirs.indexOf(s);return i<0?'·':Array.from('↑↗→↘↓↙←↖')[(i+(to?0:4))%8]}
 const parts=[],details=[];
 if(enabled('Wind')&&wind){
 const w=wind.replace(/\s+G\s*(\d+)/g,' ($1)').replace(/\b(NE|NW|SE|SW|N|E|W|S)\b/g,s=>arrow(s)+' '+s);
 parts.push(w+' kt')}
 const components=Array.from(wave.matchAll(/([NESW]{1,2})\s+([\d.]+)\/([\d.]+)/g)).sort((a,b)=>Number(b[2])-Number(a[2]));
 if(enabled('Seas')&&sea){
 const first=components[0],dir=first?components.filter(a=>a[2]===first[2]).map(a=>a[1]).filter((v,i,a)=>a.indexOf(v)===i).map(s=>arrow(s)+' '+s).join(' / '):'—';
 parts.push(dir+' '+sea+' ft')}
 if(enabled('Currents')&&current&&dirs.includes(current.to)&&Number.isFinite(current.knots)&&current.station&&current.validAST&&current.source){
 parts.push(arrow(current.to,true)+' '+current.to+' '+current.knots+' kt current');
 details.push([current.station,current.validAST,current.source].join(' · '))}
 if(!raw)details.push('Forecast pending');
 if(enabled('Wave components')&&components.length)details.push('Wave systems: '+components.map(a=>a[1]+' '+a[2]+' ft every '+a[3]+' s').join(' + '));
 const warning=enabled('Warnings')&&/advisory|warning|watch/i.test(note);
 if(warning||enabled('Showers')&&/shower|storm|rain/i.test(note))details.push(note);
 return {parts,details,warning}
};
window.salaciaPin=function(parts,warning){
 const tag=document.createElement('div');tag.className='wxpin'+(warning?' wxwarn':'');
 for(const s of parts){const l=document.createElement('div');l.textContent=s;tag.append(l)}
 if(warning)tag.setAttribute('data-warning','⚠');
 return L.divIcon({className:'sea-label',html:tag,iconSize:[136,parts.length*17+10]})
};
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
  function weather(map,node,island,control,routes,routeLayer){
 const box=document.createElement('section');box.className='wx';node.before(box);
 box.innerHTML='<div class="wxbar"><button aria-pressed="false">Weather</button><button aria-label="Previous day">‹</button><select aria-label="Date AST"></select><button aria-label="Next day">›</button><select aria-label="Forecast period"><option value="days">Day</option><option value="nights">Night</option></select><button>Full screen</button><a>Marine details</a></div><small aria-live="polite"></small>';
 const [toggle,prev,next,full]=box.querySelectorAll('button'),[date,period]=box.querySelectorAll('select'),status=box.querySelector('small');
 box.querySelector('a').href=new URL('marine/',root);
 const opts=document.createElement('div'),info=document.createElement('div');opts.className='wxopts';info.className='wxinfo';const tides=document.createElement('div');tides.className='wxinfo';const summary=document.createElement('div'),calc=document.createElement('details');
 summary.className=calc.className='wxinfo';
 calc.innerHTML='<summary>Adjust passage estimate</summary><label>Along-track current in kt (+ assists, − opposes) <input type="number" min="-3" max="3" step="0.1" value="0"></label> <label>Extra tide or dock wait in minutes <input type="number" min="0" max="720" step="1" value="0"></label> <label>Wind and wave speed adjustment in kt <input type="number" min="-3" max="2" step="0.1" value="0"></label><p>Scenario only. Use verified local conditions. Zero means no adjustment. No current measurement is assumed. Resets on date change. Estimates exclude shore and swim stops.</p>';
 box.append(opts,summary,calc,tides,node,info);
 const inputs=[...calc.querySelectorAll('input')];
 let lastDate;
 function passage(){
   const day=date.value,leg=routes.features.find(f=>f.properties.date===day)?.properties;
   routeLayer.eachLayer(l=>{if(l.feature)l.setStyle({weight:l.feature.properties.date===day?6:3,opacity:l.feature.properties.date===day?1:.65})});
   if(lastDate!==day){inputs.forEach(i=>i.value=0);lastDate=day}
   calc.hidden=summary.hidden=!leg||(island!=='overview'&&!leg.islands.includes(island));
   if(summary.hidden)return;
   if(leg.pending){
     calc.hidden=true;
     summary.classList.toggle('time-risk',day==='2027-01-03');
     summary.textContent=leg.label+' · '+leg.name+' · '+leg.note;
     return;
   }
   const [current,wait,wind]=inputs.map(i=>i.valueAsNumber),offset=current+wind;
   if(inputs.some(i=>!i.checkValidity()||!Number.isFinite(i.valueAsNumber))||leg.slow+offset<=0){summary.textContent='Check inputs. No usable progress estimate.';return}
   const elapsed=(nm,speed,round)=>round((60*nm/(speed+offset)+leg.extra+wait)/5)*5;
   const lo=elapsed(leg.low,leg.fast,Math.floor),hi=elapsed(leg.high,leg.slow,Math.ceil);
   const clock=m=>{const h=Math.floor(m/60);return (h%12||12)+':'+String(m%60).padStart(2,'0')+(h%24<12?' AM':' PM')+(h>=24?' +'+Math.floor(h/24)+'d':'')};
   const duration=m=>Math.floor(m/60)+'h'+String(m%60).padStart(2,'0');
   summary.classList.toggle('time-risk',leg.date==='2027-01-03'||leg.hour*60+hi>=leg.cutoff);
   summary.textContent=leg.label+' · '+leg.name+' · '+leg.low+'–'+leg.high+' NM · '+leg.hour+':00 AM (>7:'+leg.gate+' AM) · '+duration(lo)+'–'+duration(hi)+' · ETA '+clock(60*leg.hour+lo)+'–'+clock(60*leg.hour+hi)+' (<'+clock(leg.cutoff)+') AST. '+leg.note+(leg.hour*60+hi>990?' Late case exceeds 4:30 PM target.':'')+' Planning only.';
 }
 inputs.forEach(i=>i.oninput=passage);
 for(let i=0;i<12;i++){const s=new Date(Date.UTC(2026,11,30+i)).toISOString().slice(0,10);date.add(new Option(new Date(s+'T12:00:00Z').toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',timeZone:'UTC'}).replace(',',''),s))}
 const now=new Date(Date.now()-14400000).toISOString().slice(0,10);date.value=now<'2026-12-30'?'2026-12-30':now>'2027-01-10'?'2027-01-10':now;
 const pins=L.layerGroup().addTo(map),layers={},zones={'716':[18.56,-65.14],'726':[18.2,-65.23],'733':[17.79,-65.03],'723':[18.04,-64.5]},ids=island==='overview'?Object.keys(zones):island==='st-croix'?['733','723']:island==='vieques'?['726']:['726','716'];
 const tideCache=new Map();let data,failed=false,batch=false;
 const active=k=>map.hasLayer(layers[k]);
 function line(s){const p=document.createElement('div');p.textContent=s;info.append(p);return p}
 function render(){
 if(batch)return;passage();
 pins.clearLayers();info.replaceChildren();tides.replaceChildren();tides.hidden=!active("Tides");const on=Object.keys(layers).some(active);
 toggle.setAttribute('aria-pressed',String(on));opts.hidden=info.hidden=!on;
 prev.disabled=date.selectedIndex===0;next.disabled=date.selectedIndex===11;
 const rows=data?.[period.value]?.[date.value];
 status.textContent='AST · '+(failed?'Forecast unavailable':!data?'Loading…':(Date.now()-Date.parse(data.issued)>43200000?'Older bulletin · ':'')+'NWS '+data.issued.slice(0,16).replace('T',' ')+' AST'+(rows?'':' · Forecast pending'));
 if(!on)return;
 line('Wind (kt) · Waves (ft) · Current when available. Parentheses show gusts or larger seas.');
 const names={'716':'Northern waters','726':'Vieques, Culebra and St. John','733':'St. Croix waters','723':'Anegada Passage'};
 for(const z of ids){
 const current=data?.currents?.[date.value]?.[period.value]?.[z];
 const {parts,details,warning}=window.salaciaForecast(rows?.[z],current,active);
 if(!parts.length&&!details.length)continue;
 const row=line(names[z]+' · '+[...parts,...details].join(' · '));if(warning)row.style.color='#9c3106';
 if(island==='overview'&&parts.length){
 L.marker(zones[z],{icon:window.salaciaPin(parts,warning),title:names[z]}).bindPopup(row.cloneNode(true)).addTo(pins)
 }}
 if(active('Warnings')){const a=document.createElement('a');a.href='https://www.weather.gov/sju/marine';a.textContent='Check active NWS warnings and zone boundaries';info.append(a)}
 if(active('Tides')){
 const line=s=>{const div=document.createElement('div');div.textContent=s;tides.append(div);return div};
 line('NOAA tides · '+date.selectedOptions[0].text+' AST · H high, L low · feet relative to MLLW');
 
 for(const [key,id,name] of [['st-thomas','9751639','Charlotte Amalie'],['st-john','9751472','Cruz Bay'],['st-croix','9751364','Christiansted'],['vieques','9752695','Esperanza'],['culebra','9752235','Culebra']]){
 if(island!=='overview'&&island!==key)continue;
 const dt=date.value.replaceAll('-',''),k=id+dt,p=line(name+' · Loading…');
 if(!tideCache.has(k))tideCache.set(k,fetch('https://api.tidesandcurrents.noaa.gov/api/prod/datagetter?product=predictions&application=Salacia&datum=MLLW&interval=hilo&time_zone=lst&units=english&format=json&station='+id+'&begin_date='+dt+'&end_date='+dt,{signal:AbortSignal.timeout(10000)}).then(r=>r.json()).then(j=>j.predictions.map(t=>t.t.slice(11,16)+' '+t.type+' '+t.v+' ft').join(' · ')).catch(()=>{tideCache.delete(k);return ''}));
 const a=document.createElement('a');a.href='https://tidesandcurrents.noaa.gov/noaatidepredictions.html?id='+id+'&bdate='+dt+'&edate='+dt;a.textContent=name;
 tideCache.get(k).then(s=>p.replaceChildren(a,' · '+(s||'Unavailable — open station link')))
 }}
 }
 for(const k of ['Wind','Seas','Wave components','Showers','Warnings','Tides','Currents']){
 const l=layers[k]=L.layerGroup(),label=document.createElement('label'),check=document.createElement('input');check.type='checkbox';label.append(check,' '+k);opts.append(label);control.addOverlay(l,'Weather · '+k);
 check.onchange=()=>check.checked?map.addLayer(l):map.removeLayer(l);l.on('add remove',()=>{check.checked=active(k);render()})
 }
 toggle.onclick=()=>{const enable=!Object.keys(layers).some(active);batch=true;for(const k of Object.keys(layers))enable?map.addLayer(layers[k]):map.removeLayer(layers[k]);batch=false;render()};
 prev.onclick=()=>{date.selectedIndex--;render()};next.onclick=()=>{date.selectedIndex++;render()};date.onchange=period.onchange=render;map.on('zoomend',render);
 full.onclick=()=>{full.textContent=box.classList.toggle('wxfull')?'Exit full screen':'Full screen';map.invalidateSize()};document.addEventListener('keydown',e=>{if(e.key==='Escape'&&box.classList.contains('wxfull'))full.click()});
 if(island==='overview')toggle.click();else map.addLayer(layers.Tides);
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
      const street=L.tileLayer("https://services.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}", {
        attribution:'Esri, HERE, Garmin, USGS, OpenStreetMap contributors and GIS User Community', maxZoom:19
      });
      const satellite=L.tileLayer("https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
        attribution:'<a href="https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9">Esri World Imagery</a> · Esri, Vantor, Earthstar Geographics and GIS User Community', maxZoom:19
      });
      const chartURL="https://gis.charttools.noaa.gov/arcgis/rest/services/MCS/NOAAChartDisplay/MapServer/exts/MaritimeChartService/WMSServer";
      const chart=L.tileLayer.wms(chartURL,{layers:"0,1,2,6,7,9,11,12",format:"image/png",version:"1.1.1",attribution:'<a href="https://nauticalcharts.noaa.gov/">NOAA Chart Display Service</a> · NOT FOR NAVIGATION',maxZoom:19});
      const bathy=L.tileLayer.wms("https://wms.gebco.net/mapserv?",{layers:"gebco_latest_2",format:"image/jpeg",version:"1.3.0",attribution:'<a href="https://www.gebco.net/">GEBCO global grid</a> · coarse bathymetry, not for navigation',maxNativeZoom:12,maxZoom:19});
      const services={};
      const routeLayer=L.layerGroup();
      const groups={};
      items.forEach(f=>{const k=f.properties.category;if(!groups[k])groups[k]=L.layerGroup().addTo(map);});
      const note=document.createElement('small');
      note.className='trip-disclaimer';
      note.textContent='Approximate locations · not for navigation';
      const setNote=(msg)=>{note.textContent=msg;};
      for(const [label,layer] of Object.entries({"Street":street,"Satellite":satellite,"NOAA nautical chart":chart,"Depths (GEBCO relief)":bathy})){
        layer.on("tileerror",()=>{if(map.hasLayer(layer))setNote(label+" tiles unavailable or restricted. Switch layers; use official onboard charts.");});
        layer.on("load",()=>{if(map.hasLayer(layer))setNote("Approximate locations · not for navigation");});
      }
      street.addTo(map);
      const labels={marina:"Marinas / fuel & water",mooring:"Mooring candidates",anchorage:"Anchorage candidates",snorkel:"Snorkeling",restaurant:"Dining",activity:"Activities",fuel:"Fuel",water:"Water",hazard:"Hazards / OFF LIMITS",provisioning:"Provisioning / shore services"};
      for(const [key,group] of Object.entries(groups))services[labels[key]||key]=group;
      if(overview){services["Planned island loop"]=routeLayer;routeLayer.addTo(map);}
      // NOAA WMS 3 includes cables and obstructions, 5 carries special areas.
      const caution=document.createElement('div');
      caution.className='wxinfo';caution.hidden=true;
      caution.innerHTML='<strong>Simplified chart</strong> · Omits chart information pointers, traffic routes, underwater obstructions, cables and special areas including restrictions. Check the <a href="https://nauticalcharts.noaa.gov/enconline/enconline.html">official NOAA ENC</a> before routing or anchoring.';
      
      chart.on('add remove',()=>caution.hidden=!map.hasLayer(chart));
      const selector=L.control.layers({"Street":street,"Satellite":satellite,"NOAA simplified · hazards omitted":chart,"Depths (GEBCO)":bathy},services,{collapsed:true}).addTo(map);
      const bounds = L.latLngBounds([]);
      if(overview) {
        L.geoJSON(routes,{style:{color:'#cc4c2c',dashArray:'7 7'},onEachFeature:(f,l)=>{
          const p=f.properties;
          l.bindPopup(p.label+' · '+p.name+(p.pending?' · '+p.note:' · '+p.low+'–'+p.high+' NM')+'<br>Sequence only. Never follow this line.');
        }}).eachLayer(l=>routeLayer.addLayer(l));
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
      weather(map,node,island,selector,routes,routeLayer);node.before(caution);node.after(note);
      const wrap=node.parentElement,bar=wrap.querySelector('.wxbar');
      const legend=document.createElement('details');legend.className='tripkey';
      legend.innerHTML=`<summary>Map legend</summary>
      <div class="keybody"><b>Trip markers</b><div class="keycolors"></div>
      <p>Dots on the overview become numbered places on island maps. Select a marker for details. Orange dashes connect planned stops, including across land. Select a date for a thicker leg or tap a line for mileage. Never steer along a connector. Red pins flag hazards or exclusions. They do not show boundaries.</p>
      <p><a href="https://nauticalcharts.noaa.gov/publications/us-chart-1.html">NOAA Chart No. 1 illustrated symbol guide</a></p>
      <b>What the simplified NOAA view leaves out</b><p>Wavy magenta lines usually mark submarine cables. Lines with T-shaped ticks or crosses can outline restricted waters or maritime limits. Check sections L and N of Chart No. 1 and the full chart before anchoring. Other obstructions are also omitted.</p><b>Other NOAA chart markings</b>
      <ul><li>Small numbers in water are soundings. Curved depth contours connect equal depths. Verify units and datum on the official chart.</li>
      <li>Straight leaders to magenta i boxes point to chart notes. The planning view hides those and the traffic layer. Colored lines at lights may mark sector limits. A magenta flare marks a light. Fl means flashing, F fixed, R red and G green in light descriptions.</li>
      <li>Isolated star-like marks can indicate rocks. Crosses, dotted danger lines and reef symbols require a closer look at Chart No. 1, section K.</li>
      <li>Blue shading emphasizes shallow water. White water gives no guarantee of clearance. GEBCO is regional relief only.</li></ul>
      <b>Weather</b><p>Arrows point toward travel. Wind and wave letters show where they come from. Parentheses show gusts (kt) or occasional larger seas (ft). Wave direction follows the tallest reported component. A dash means direction unavailable. Current letters show flow toward the named direction. H and L are high and low tides relative to mean lower low water. AST is UTC−4.</p>
      <p>Use the stacked layers control to hide individual trip categories or switch backgrounds. Street and satellite views omit nautical chart information.</p></div>`;
      for(const k of Object.keys(groups)){const item=document.createElement('span');item.style.setProperty('--dot',categoryColor[k]||'#0c6076');item.textContent=labels[k]||k;legend.querySelector('.keycolors').append(item)}
      bar.after(legend);
      // Rebuild after Material for MkDocs instant navigation as necessary.
      setTimeout(()=>map.invalidateSize(),200);
    });
  }
  if (document.readyState==="loading") document.addEventListener("DOMContentLoaded",renderMaps);
  else renderMaps();
  if(window.document$ && typeof window.document$.subscribe==="function") window.document$.subscribe(renderMaps);
})();
