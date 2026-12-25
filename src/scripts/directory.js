import {normalize,cityData} from './maps.js';
const $=s=>document.querySelector(s);
const filter=$('#filter');
const rows=[...document.querySelectorAll('.panel-row')];
const places=rows.map(row=>{
  const p=cityData(row);
  return {...p,row,region:row.dataset.region,key:normalize(p.name+' '+p.label)};
});
const more=$('#more'), empty=$('#empty');
const chips=[...document.querySelectorAll('.directory .chip')];
let region='All',limit=24,matches=places;
function apply() {
  const query=normalize(filter.value);
  matches=places.filter(p=>(region==='All'||region===p.region)&&p.key.includes(query));
  const visible=new Set(matches.slice(0,limit));
  for(const p of places) p.row.hidden=!visible.has(p);
  empty.hidden=matches.length>0;
  more.hidden=matches.length<=limit;
}
function choose(regionName) {
  region=regionName;
  for(const chip of chips) chip.setAttribute('aria-pressed',String(chip.dataset.region===region));
  limit=24;apply();
}
chips.forEach(c=>c.onclick=()=>choose(c.dataset.region));
filter.oninput=()=>{limit=24; apply();};
more.onclick=()=>{ const next=matches[limit];limit+=48;apply();next?.row.focus({preventScroll:true}); };
apply();
// Posters or a plain list, remembered for next time.
const wall=$('#panel-list'), asWall=$('#view-wall'), asList=$('#view-list');
function show(posters){
  wall.classList.toggle('wall',posters);
  asWall.setAttribute('aria-pressed',String(posters));asList.setAttribute('aria-pressed',String(!posters));
}
[[asWall,true],[asList,false]].forEach(([b,posters])=>b.onclick=()=>{show(posters);try{localStorage.setItem('vp-view',posters?'wall':'list');}catch{}});
try{if(localStorage.getItem('vp-view')==='list')show(false);}catch{}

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
