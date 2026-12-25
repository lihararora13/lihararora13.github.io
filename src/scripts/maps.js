// All map code and the world outline live on this site. Load street tiles only at closer zooms.
let library;
export function leaflet() {
  return library ??= new Promise((resolve,reject) => {
    const css = document.createElement('link');
    css.rel = 'stylesheet'; css.href = '/leaflet/leaflet.css';
    const script = document.createElement('script');
    script.src = '/leaflet/leaflet.js';
    const ready = [css,script].map(asset=>new Promise((ok,fail)=>{
      asset.onload=ok;
      asset.onerror=fail;
    }));
    Promise.all(ready).then(()=>resolve(window.L),reject);
    document.head.append(css, script);
  });
}
export function normalize(s) {
  return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
}
export function cityData(row) {
  const link = row.querySelector('a') || row;
  return { name:row.querySelector('h3').textContent, label:row.dataset.country || row.querySelector('span').textContent,
    href:link.href, lat:Number(row.dataset.lat), lng:Number(row.dataset.lng) };
}
export async function atlas(el, locations, city=false) {
  const L = await leaflet();
  const map = L.map(el,{scrollWheelZoom:false,zoomControl:false,minZoom:city?2:0,maxZoom:18,zoomSnap:city?1:.25,attributionControl:false});
  L.control.zoom({position:'topright'}).addTo(map);
  const credit=L.control.attribution({prefix:false}).addTo(map);
  const streets=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
    minZoom:city?2:6,maxZoom:18,noWrap:true,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(map);
  let loaded=false;
  streets.on('tileload',()=>{ loaded=true; el.classList.remove('no-tiles'); });
  streets.on('tileerror',()=>{ if(!loaded) el.classList.add('no-tiles'); });
  const markers=L.layerGroup().addTo(map);
  let land;
  if(!city) {
    const geo=await fetch('/art/land.geojson').then(r=>r.json());
    land=L.geoJSON(geo,{interactive:false,style:{fillColor:'#adc599',fillOpacity:1,color:'#819f74',weight:.65}});
    credit.addAttribution('Natural Earth');
  }
  let active=[];
  function paint(){
    const z=map.getZoom();
    if(!map.getContainer().clientWidth) return;
    if(land) {
      if(z<6) land.addTo(map); else land.remove();
      el.classList.toggle('wide',z<6);
    }
    markers.clearLayers();
    // Combine nearby points in screen space so markers never hide one another.
    const groups=[];
    const distance=city ? 37 : 43;
    for(const p of active) {
      const point=map.project([p.lat,p.lng],z);
      const near=groups.find(g=>point.distanceTo(g.point)<distance);
      if(near) near.items.push(p);
      else groups.push({point,items:[p]});
    }
    const labels=[];
    for(const {point,items} of groups) {
      const p=items[0], n=items.length;
      const centre=[p.lat,p.lng];
      const label=n>1?n+(city?' spots':' cities'):p.name;
      const m=L.marker(centre,{title:label,icon:L.divIcon({className:'pin'+(n>1?' cluster':''),html:'<span>'+(n>1?(city?(n<4?items.map(i=>i.rank).join(' · '):n+' spots'):n):p.rank??'')+'</span>',iconSize:[32,32]})}).addTo(markers);
      const icon=m.getElement();
      if(!icon) continue;
      icon.setAttribute('aria-label',label);
      if (n>1 && z<18) {
        m.on('click',()=>map.setView(centre,Math.min(z+2,18)));
      } else {
        const card=document.createElement('div');
        for(const item of items){
          const a=document.createElement('a');
          a.href=item.href;
          a.textContent=(item.rank?'#'+item.rank+' ':'')+item.name+' →';
          card.append(a,document.createElement('br'),item.label,document.createElement('br'));
        }
        m.bindPopup(card,{maxHeight:180});
      }
      if(city && n===1 && p.label) {
        const box=point.add([0,35]);
        const conflict=labels.some(l=>Math.abs(l.x-box.x)<124 && Math.abs(l.y-box.y)<32)
          || groups.some(g=>Math.abs(g.point.x-box.x)<78 && Math.abs(g.point.y-box.y)<32);
        if(!conflict){
          const area=document.createElement('small');
          area.className='neighborhood';
          area.textContent=p.label;
          icon.append(area);
          labels.push(box);
        }
      }
    }
  }

  function update(items) {
    active=items.filter(p=>Number.isFinite(p.lat)&&Number.isFinite(p.lng));
    map.invalidateSize();
    map.closePopup();
    if(active.length) {
      const bounds=L.latLngBounds(active.map(p=>[p.lat,p.lng]));
      if(!city && active.length>500) map.fitBounds([[-53,-158],[69,178]],{padding:[18,18],animate:false});
      else map.fitBounds(bounds,{padding:city?[66,68]:[36,36],maxZoom:city?16:8,animate:false});
    } else map.setView([20,8],1,{animate:false});
    paint();
  }
  update(locations);
  const observer=new ResizeObserver(()=>{if(el.clientWidth) map.invalidateSize();});
  observer.observe(el);
  map.on("zoomend",paint);
  return update;
}
