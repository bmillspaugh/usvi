(()=>{
const root=document.getElementById('sea');if(!root)return;
const el=id=>document.getElementById(id),day=el('day'),today=new Date(Date.now()-14400000).toISOString().slice(0,10);
for(let i=0;i<12;i++){const date=new Date(Date.UTC(2026,11,30+i)).toISOString().slice(0,10);day.add(new Option(date,date))}
day.value=today<'2026-12-30'?'2026-12-30':today>'2027-01-10'?'2027-01-10':today;
const map=window.L&&L.map('chart',{scrollWheelZoom:false});
if(map){L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap contributors'}).addTo(map);map.fitBounds([[17.64,-65.75],[18.69,-64.32]])}
else el('chart').hidden=true;
const pins=map&&L.layerGroup().addTo(map);
const zones=[['716','Northern waters',18.56,-65.14],['726','Vieques / St. John',18.2,-65.23],['733','St. Croix waters',17.79,-65.03],['723','Anegada Passage',18.04,-64.5]];
let data,seq=0;
function render(){
const date=day.value,n=++seq,rows=data?.days[date];
el('issued').textContent=data?((Date.now()-Date.parse(data.issued)>43200000?'Older bulletin • ':'')+'NWS daytime forecast issued '+data.issued.slice(0,16).replace('T',' ')+' AST'+(rows?'':' • Forecast pending for this date')):'Forecast unavailable';
pins?.clearLayers();el('zones').replaceChildren();
for(const [id,name,y,x] of zones){
const [wind,seas,waves,note]=(rows?.[id]||'').split('|'),label='AMZ'+id+' · '+name;
const brief=wind?wind+' kt · '+seas+' ft':'Pending';
const p=document.createElement('p');p.textContent=[label,brief,waves&&'Waves '+waves+' ft/s',note].filter(Boolean).join(' — ');el('zones').append(p);
if(map){const box=document.createElement('div');box.style='background:#063855;color:white;padding:5px;border-radius:6px;text-align:center;font:12px/1.4 sans-serif';box.textContent='AMZ'+id+' · '+(wind?wind+' kt':'Pending');if(seas)box.append(document.createElement('br'),'Seas '+seas+' ft');L.marker([y,x],{icon:L.divIcon({html:box,className:'sea-label',iconSize:[124,48]})}).bindPopup(p.cloneNode(true)).addTo(pins)}
}
el('tides').replaceChildren();
for(const [id,name] of [['9751639','Charlotte Amalie'],['9751472','Cruz Bay'],['9751364','Christiansted'],['9752695','Esperanza']]){
const a=document.createElement('a'),p=document.createElement('p'),s=document.createElement('span'),dt=date.replaceAll('-','');a.textContent=name;a.href='https://tidesandcurrents.noaa.gov/noaatidepredictions.html?id='+id+'&bdate='+dt+'&edate='+dt;s.textContent=' · Loading…';p.append(a,s);el('tides').append(p);
fetch('https://api.tidesandcurrents.noaa.gov/api/prod/datagetter?product=predictions&application=Salacia&datum=MLLW&interval=hilo&time_zone=lst&units=english&format=json&station='+id+'&begin_date='+dt+'&end_date='+dt,{signal:AbortSignal.timeout(10000)}).then(r=>r.json()).then(j=>{let v=j.predictions.filter(t=>t.t.startsWith(date)).map(t=>t.t.slice(11,16)+' '+t.type+' '+t.v+' ft');if(!v.length)throw Error();if(n===seq)s.textContent=' · '+v.join(' · ')}).catch(()=>s.textContent=' · Unavailable here. Open NOAA station.')
}}
day.onchange=render;
fetch(new URL('../data/marine.json',document.currentScript.src),{cache:'no-store'}).then(r=>r.json()).then(j=>data=j).catch(()=>{}).finally(render)
})();