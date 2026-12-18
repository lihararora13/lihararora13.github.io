import {normalize,cityData,atlas} from './maps.js';
const $=s=>document.querySelector(s);
const search=$('#city-search'), popup=$('#suggestions'), filter=$('#filter');
const rows=[...document.querySelectorAll('.panel-row')];
const places=rows.map(row=>{
  const p=cityData(row);
  return {...p,row,region:row.dataset.region,key:normalize(p.name+' '+p.label)};
});
const list=$('#panel-list'), map=$('#world-map'), more=$('#more'), empty=$('#empty');
const chips=[...document.querySelectorAll('.chip')];
let region='All',limit=24,matches=places,updateMap,opening=false;
function apply() {
  const query=normalize(filter.value);
  matches=places.filter(p=>(region==='All'||region===p.region)&&p.key.includes(query));
  const visible=new Set(matches.slice(0,limit));
  for(const p of places) p.row.hidden=!visible.has(p);
  empty.hidden=matches.length>0;
  more.hidden=!map.hidden||matches.length<=limit;
  if(updateMap&&!map.hidden) updateMap(matches);
  if(!map.hidden && !matches.length) map.before(empty);
  else list.after(empty);
}
function choose(regionName) {
  region=regionName;
  for(const chip of chips) chip.setAttribute('aria-pressed',String(chip.dataset.region===region));
  limit=24;apply();
}
chips.forEach(c=>c.onclick=()=>choose(c.dataset.region));
filter.oninput=()=>{limit=24; apply();};
more.onclick=()=>{ const next=matches[limit];limit+=48;apply();next?.row.focus({preventScroll:true}); };
async function view(showMap) {
  $('#view-list').setAttribute('aria-pressed',String(!showMap));
  $('#view-map').setAttribute('aria-pressed',String(showMap));
  map.hidden=!showMap;list.hidden=showMap;
  apply();
  if(showMap&&!updateMap&&!opening) {
    opening=true;
    try {updateMap=await atlas(map,matches);if(!map.hidden) updateMap(matches);}
    catch {$('#view-map').disabled=true;view(false);}
  }
}
function jump() {
  if(['#map','#cities'].includes(location.hash)) {
    view(location.hash==='#map');
    $('#cities').scrollIntoView({block:'start'});
  }
}
$('#view-map').onclick=()=>{history.replaceState(null,'','#map');view(true);};
$('#view-list').onclick=()=>{history.replaceState(null,'','#cities');view(false);};
window.addEventListener('hashchange',jump);
document.querySelectorAll('a[href="/#map"],a[href="/#cities"]').forEach(a=>a.addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey)return;
  e.preventDefault();
  if(a.classList.contains('map-link')){
    filter.value=search.value.trim();
    choose('All');
  }
  history.pushState(null,'',a.hash);jump();
  if(e.detail===0 && a.hash==='#map')$('#view-map').focus({preventScroll:true});
}));
view(false);jump();

// Keep keyboard focus in the search box while navigating the suggestions.
let suggestions=[], cursor=-1;
function hide(){
  popup.hidden=true;search.setAttribute('aria-expanded','false');
  search.removeAttribute('aria-activedescendant');cursor=-1;
}
function suggest(){
  const q=normalize(search.value);hide();
  if(!q){suggestions=[];return;}
  suggestions=places.filter(p=>p.key.includes(q)).sort((a,b)=>a.key.indexOf(q)-b.key.indexOf(q)).slice(0,5);
  popup.replaceChildren();
  if(!suggestions.length)popup.textContent=empty.textContent;
  suggestions.forEach((p,i)=>{
    const a=document.createElement('a'), small=document.createElement('small');
    a.id='match-'+i; a.href=p.href; a.tabIndex=-1; a.setAttribute('role','option');a.setAttribute('aria-selected','false');
    small.textContent=p.label; a.append(p.name,small); popup.append(a);
  });
  popup.hidden=false;search.setAttribute('aria-expanded','true');
}
search.oninput=search.onfocus=suggest;
search.onkeydown=e=>{
  if(e.key==='Escape'&&!popup.hidden) {e.preventDefault();hide();return;}
  if(!['ArrowDown','ArrowUp'].includes(e.key))return;
  e.preventDefault();if(popup.hidden)suggest();
  if(popup.hidden||!suggestions.length)return;
  cursor=cursor<0?(e.key==='ArrowDown'?0:suggestions.length-1):(cursor+(e.key==='ArrowDown'?1:-1)+suggestions.length)%suggestions.length;
  [...popup.children].forEach((a,i)=>a.setAttribute('aria-selected',String(i===cursor)));
  search.setAttribute('aria-activedescendant','match-'+cursor);
  popup.children[cursor].scrollIntoView({block:'nearest'});
};
search.form.onsubmit=e=>{
  e.preventDefault();
  const q=normalize(search.value);
  const target=cursor>=0?suggestions[cursor]:places.find(p=>normalize(p.name)===q);
  if(target){location.assign(target.href);return;}
  hide();filter.value=search.value;choose('All');history.pushState(null,'','#cities');jump();filter.focus({preventScroll:true});
};
for (const event of ['focusin','pointerdown'])document.addEventListener(event,e=>{if(!search.form.contains(e.target))hide();});

const deck=$('#postcards');
const [prev,next]=document.querySelectorAll('.slide-buttons button');
function checkEnds(){
  prev.disabled=deck.scrollLeft<2;
  next.disabled=deck.scrollLeft+deck.clientWidth>=deck.scrollWidth-2;
}
deck.addEventListener('scroll',checkEnds,{passive:true});
new ResizeObserver(checkEnds).observe(deck);
[prev,next].forEach((button,i)=>button.onclick=()=>{
  const step=deck.children[1].offsetLeft-deck.children[0].offsetLeft;
  deck.scrollBy({left:step*(i?1:-1),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
});
checkEnds();
