// The illustrated world. Far out it is a travel poster you can pick cities from; close in it is a street map in the same inks.
import { leaflet } from './maps.js';
import { CRAVINGS, matcher, menuOf, normalize } from '../lib/crave.js';
import { LANDMARKS } from '../lib/art.js';
const $ = (s) => document.querySelector(s), el = (t, text = '', cls = '') => { const e = document.createElement(t); e.textContent = text; if (cls) e.className = cls; return e; };
const STREETS = 5.5, DEEP = 10.5, still = matchMedia('(prefers-reduced-motion:reduce)').matches, miles = /^en-(US|GB)/.test(navigator.language), pen = document.createElement('canvas').getContext('2d');
const cities = [...document.querySelectorAll('.panel-row')].map((r) => { const name = r.querySelector('h3').textContent; return { slug: r.dataset.slug, name, country: r.querySelector('span').textContent, lat: +r.dataset.lat, lng: +r.dataset.lng, total: parseInt(r.querySelector('small').textContent, 10), href: r.href, key: normalize(name) }; }).filter((c) => c.lat || c.lng);
const bySlug = new Map(cities.map((c) => [c.slug, c])), order = new Map(LANDMARKS.map((s, i) => [s, i])), stage = $('#world'), card = $('#card'), say = $('#say'), route = $('#route');
const away = (a, b) => { const r = Math.PI / 180; return 12742 * Math.asin(Math.sqrt(Math.sin(((b.lat - a.lat) * r) / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lng - a.lng) * r) / 2) ** 2)); };
const far = (km) => { const d = miles ? km / 1.609 : km; return `${d < 10 ? d.toFixed(1) : Math.round(d).toLocaleString('en')} ${miles ? 'mi' : 'km'}`; };
let L, map, places = [], spotsOf = new Map(), me = null, craving = null, veg = false, cheap = false, city = null, chosen = null, last = null, trip = 0;
const fits = (p) => (!veg || p.veg) && (!cheap || p.price === 1) && (!craving || craving.test.test(p.menu));
const ids = new Map();
/** How many spots in each city pass the filters. Null while nothing is filtered. */
const tally = () => { if (!veg && !cheap && !craving) return null; const n = new Map(); for (const p of places) if (fits(p)) n.set(p.city, (n.get(p.city) ?? 0) + 1); return n; };

const loaded = fetch('/places.json').then((r) => { if (!r.ok) throw Error('places'); return r.json(); }).then((l) => {
  places = l.map(([id, name, slug, rank, v, price, area, lat, lng, cuisine, dishes]) => ({ id, name, city: slug, rank, veg: !!v, price, area, lat, lng, dishes, key: normalize(name), where: bySlug.get(slug), menu: menuOf({ name, cuisine, dishes }) })).filter((p) => p.where);
  for (const p of places) { ids.set(p.id, p); if (!spotsOf.has(p.city)) spotsOf.set(p.city, []); spotsOf.get(p.city).push(p); }
});
loaded.catch(() => { say.textContent = 'The list of spots did not load. Check your connection and reload.'; });

/* ---- the map ---- */
let dots, marks, base;
const least = () => { const s = map.getSize(); return Math.ceil(Math.max(Math.log2(s.x / 256), Math.log2(s.y / 152.8)) * 4) / 4; };
const homeCity = () => { const z = normalize(Intl.DateTimeFormat().resolvedOptions().timeZone?.split('/').pop().replace(/_/g, ' ') ?? ''); return cities.find((c) => c.key === z); };
const ready = leaflet().then((lib) => {
  L = lib; map = L.map(stage, { zoomControl: false, attributionControl: false, scrollWheelZoom: false, zoomSnap: 0.25, maxZoom: 18, maxBounds: [[-60, -180], [80, 180]], maxBoundsViscosity: 1, wheelPxPerZoomLevel: 110 });
  L.control.zoom({ position: 'topright' }).addTo(map); L.control.attribution({ prefix: false, position: 'bottomright' }).addTo(map).addAttribution('Natural Earth');
  world(true); map.setMinZoom(least()); map.createPane('poster').style.zIndex = 150;
  base = L.imageOverlay('/art/world.webp', [[-60, -180], [80, 180]], { pane: 'poster', className: 'world-art' }).addTo(map);
  L.tileLayer('/art/world/{x}-{y}.webp', { pane: 'poster', className: 'world-art', tileSize: 512, zoomOffset: -1, minNativeZoom: 5, maxNativeZoom: 5, minZoom: 4, maxZoom: 5, noWrap: true, bounds: [[-60, -180], [80, 180]] }).addTo(map);
  // The picture zooms smoothly; streets are sharpest at whole levels, so past that point the zoom always lands on one.
  map._limitZoom = (z) => { const step = z >= STREETS ? 1 : 0.25; return Math.max(map.getMinZoom(), Math.min(map.getMaxZoom(), Math.round(z / step) * step)); };
  const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { minZoom: 6, maxZoom: 18, noWrap: true, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(map); let any = false; tiles.on('tileload', () => { any = true; stage.classList.remove('no-tiles'); }); tiles.on('tileerror', () => { if (!any) stage.classList.add('no-tiles'); });
  dots = L.layerGroup().addTo(map); marks = L.layerGroup().addTo(map); const ink = L.canvas({ padding: 0.3, tolerance: 8 }); dots.ink = ink;
  map.on('zoomstart', () => { route.replaceChildren(); }); map.on('moveend', paint);
  // The wheel only zooms once somebody has touched the map, so the page still scrolls past it.
  map.on('mousedown', () => map.scrollWheelZoom.enable()); stage.addEventListener('mouseleave', () => map.scrollWheelZoom.disable());
  let sized; new ResizeObserver(() => { clearTimeout(sized); sized = setTimeout(() => { if (!stage.clientWidth) return; const all = map.getZoom() <= map.getMinZoom() + 0.01; map.invalidateSize(); map.setMinZoom(least()); if (all && !city && !chosen) world(true); paint(); }, 90); }).observe(stage); paint();
});
ready.catch(() => { say.textContent = 'The map did not load. The full list of cities is below.'; });
const idle = (go) => (map._animatingZoom ? map.once('zoomend', () => setTimeout(go)) : go());
function world(now = false) { const s = map.getSize(), tall = s.x < s.y * 1.55, h = homeCity(), z = Math.max(least(), tall ? 2 : 0); map.setView(tall ? [h ? h.lat * 0.7 : 30, h?.lng ?? 10] : [25, 6], z, { animate: !now && !still }); }

/* ---- what is drawn on it ---- */
const wide = (t, size) => { pen.font = `650 ${size}px dm-sans,sans-serif`; return pen.measureText(t).width; };
const pin = (o, cls, inner, tip, go, z = 0) => { const m = L.marker([o.lat, o.lng], { icon: L.divIcon({ className: cls, html: inner, iconSize: null }), title: tip, zIndexOffset: z }).addTo(marks); m.on('click', go); m.getElement().setAttribute('aria-label', tip); return m; };
function paint() {
  if (!map) return; const z = map.getZoom(), box = map.getSize(), view = map.getBounds(), n = tally(); dots.clearLayers(); marks.clearLayers();
  stage.classList.toggle('wide', z < STREETS); $('#out').hidden = z < map.getMinZoom() + 0.6; const taken = [[box.x - 58, 0, box.x, 100]], c0 = card.getBoundingClientRect(), s0 = stage.getBoundingClientRect(); if (!card.hidden && innerWidth > 800) taken.push([c0.left - s0.left, c0.top - s0.top, c0.right - s0.left, c0.bottom - s0.top]);
  if (!$('#out').hidden) taken.push([box.x - 150, box.y - 100, box.x, box.y - 20]); const names = []; const free = (b) => b[0] > 2 && b[2] < box.x - 2 && b[1] > 2 && b[3] < box.y - 2 && !taken.some((t) => b[0] < t[2] && b[2] > t[0] && b[1] < t[3] && b[3] > t[1]);
  if (z >= DEEP && places.length) {
    const l = places.filter((p) => fits(p) && view.contains([p.lat, p.lng])).sort((a, b) => (b === chosen) - (a === chosen) || a.rank - b.rank), at = l.map((p) => map.latLngToContainerPoint([p.lat, p.lng])); at.forEach((a) => taken.push([a.x - 15, a.y - 15, a.x + 15, a.y + 15]));
    l.forEach((p, i) => { const { x, y } = at[i], w = wide(p.name, 14) + 16, spots = [['b', [x - w / 2, y + 17, x + w / 2, y + 41]], ['r', [x + 19, y - 12, x + 19 + w, y + 12]], ['l', [x - 19 - w, y - 12, x - 19, y + 12]], ['t', [x - w / 2, y - 41, x + w / 2, y - 17]]], s = spots.find((s) => free(s[1])); if (s) taken.push(s[1]); pin(p, `pin spot${p.rank === 1 ? ' first' : ''}${p === chosen ? ' on' : ''}${window.VP.has(p.id) ? ' eaten' : ''}`, `<span>${p.rank}</span>${el('b', p.name, s ? s[0] : 'b hush').outerHTML}`, `${p.name}, No. ${p.rank} in ${p.where.name}`, () => show(p), p === chosen ? 1000 : 9 - p.rank); });
    tell(l.length ? `${l.length} ${l.length === 1 ? 'spot' : 'spots'} on this map` : 'Nothing here with these choices. Zoom out or move the map.'); return;
  }
  const l = cities.filter((c) => (!n || n.has(c.slug)) && view.pad(0.05).contains([c.lat, c.lng])).sort((a, b) => (b === city) - (a === city) || (order.get(a.slug) ?? 99) - (order.get(b.slug) ?? 99) || (n ? n.get(b.slug) - n.get(a.slug) : 0) || a.name.length - b.name.length), r = Math.min(6, 1.5 + z * 0.75);
  const big = z < STREETS ? Math.min(230, 85 * 1.4 ** (z - 2.4) * (box.x < 600 ? 1 : 1.05)) : 0, tag = z < STREETS ? 12.5 : 14;
  for (const c of l) {
    const { x, y } = map.latLngToContainerPoint([c.lat, c.lng]), tip = `${c.name}, ${c.country}: ${n ? n.get(c.slug) : c.total} spots`, w = wide(c.name, tag) + 10; let art = false;
    if (big && !n && order.has(c.slug)) { const b = [x - big * 0.37, y - big * 0.62, x + big * 0.37, y + 19]; if (free(b)) { taken.push(b); names.push([x - w / 2, y - 2, x + w / 2, y + 19]); art = true; pin(c, 'landmark', `<img src="/art/places/${c.slug}.webp" alt="" style="width:${big.toFixed(0)}px"/>${el('b', c.name).outerHTML}`, tip, () => visit(c), Math.round(y)); } }
    if (!art) { const b = z >= STREETS ? [x - w / 2, y - 13, x + w / 2, y + 13] : [x - w / 2, y + 4, x + w / 2, y + 19], name = (z >= STREETS || z > 3.4 || n || c === city) && free(b); if (name) { taken.push(b); pin(c, `town${z >= STREETS ? ' sign' : ''}`, el('b', c.name).outerHTML, tip, () => visit(c)); } if ((!name || z < STREETS) && !names.some((t) => x > t[0] && x < t[2] && y > t[1] && y < t[3])) L.circleMarker([c.lat, c.lng], { renderer: dots.ink, radius: n ? r + Math.min(5, n.get(c.slug) * 0.7) : r, color: '#fff8e7', weight: 1.4, fillColor: n ? '#ed4826' : '#103e30', fillOpacity: 1 }).bindTooltip(c.name, { direction: 'top', offset: [0, -4], className: 'tip' }).on('click', () => visit(c)).addTo(dots); }
  }
  const seen = l.filter((c) => view.contains([c.lat, c.lng])).length; tell(craving || n ? `${seen} ${seen === 1 ? 'city' : 'cities'}${craving ? ` with ${craving.name.toLowerCase()}` : ''} on this map` : z < map.getMinZoom() + 0.6 ? `${cities.length} cities. Pick a landmark, or tap any dot.` : `${seen} ${seen === 1 ? 'city' : 'cities'} on this map`);
}
const tell = (t) => { say.textContent = t; };

/* ---- the plane ---- */
function hop(from, to) {
  const a = map.latLngToContainerPoint([from.lat, from.lng]), b = map.latLngToContainerPoint([to.lat, to.lng]), s = map.getSize(), d = a.distanceTo(b); if (still || document.hidden || d < 90 || map.getZoom() >= STREETS || b.x < 0 || b.y < 0 || b.x > s.x || b.y > s.y) return Promise.resolve();
  const lift = Math.min(170, d * 0.32), P = `M${a.x} ${a.y}Q${(a.x + b.x) / 2} ${Math.min(a.y, b.y) - lift} ${b.x} ${b.y}`, NS = 'http://www.w3.org/2000/svg', mk = (t, o) => { const e = document.createElementNS(NS, t); for (const k in o) e.setAttribute(k, o[k]); return e; };
  const mask = mk('mask', { id: 'flown', maskUnits: 'userSpaceOnUse', x: 0, y: -200, width: s.x, height: s.y + 200 }), wipe = mk('path', { d: P, fill: 'none', stroke: '#fff', 'stroke-width': 12 }), trail = mk('path', { d: P, class: 'trail', mask: 'url(#flown)' }), craft = mk('path', { class: 'craft', d: 'M-36 1L-47 -15L-40 -15L-26 -5H-6L-21 -34L-10 -34L13 -6L36 -6Q52 -4 51 1Q46 7 32 7L11 6L-14 32H-23L-7 5L-29 5L-41 9L-46 8Z' }); mask.append(wipe); route.replaceChildren(mask, trail, craft); const len = wipe.getTotalLength(), time = Math.min(1250, 650 + d * 0.7), mineNow = trip; wipe.style.strokeDasharray = len; wipe.style.strokeDashoffset = len;
  return new Promise((done) => { const t0 = performance.now(), step = (now) => { if (mineNow !== trip) return done(); const t = Math.min(1, (now - t0) / time), e = t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2, p = wipe.getPointAtLength(e * len), q = wipe.getPointAtLength(Math.min(len, e * len + 2)), r = wipe.getPointAtLength(Math.max(0, e * len - 2)), turn = (Math.atan2(q.y - r.y, q.x - r.x) * 180) / Math.PI, flip = Math.abs(turn) > 90 ? -1 : 1; wipe.style.strokeDashoffset = len * (1 - e); craft.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${turn}) scale(${0.62 * (0.75 + Math.sin(e * 3.14) * 0.45)} ${flip * 0.62 * (0.75 + Math.sin(e * 3.14) * 0.45)})`); t < 1 ? requestAnimationFrame(step) : setTimeout(done, 120); }; requestAnimationFrame(step); setTimeout(done, time + 900); });
}

/* ---- going places ---- */
const mark = (s) => history.replaceState(null, '', s || location.pathname), arrive = () => { const f = $('#map').getBoundingClientRect(); if (f.top > innerHeight * 0.45 || f.top < -160) $('#map').scrollIntoView({ behavior: still ? 'instant' : 'smooth', block: 'start' }); };
const room = () => (innerWidth > 800 ? { paddingTopLeft: [372, 60], paddingBottomRight: [70, 60] } : { padding: [40, 40] });
/** Street tiles are sharpest at whole zoom levels, so trips always end on one. */
const fly = (b, now) => idle(() => { map.options.zoomSnap = 1; map.flyToBounds(b, { ...room(), maxZoom: 15, duration: still || now ? 0 : 1.3, animate: !still && !now }); map.options.zoomSnap = 0.25; });
function shut() { city = chosen = null; card.hidden = true; }
async function visit(c, now = false) {
  const id = ++trip, from = last ?? homeCity() ?? bySlug.get('london'); arrive(); chosen = null; city = c; mark(`?city=${c.slug}#map`); await Promise.all([ready, loaded]); if (id !== trip) return; card.hidden = true;
  if (!now && from && from !== c) { if (map.getZoom() < STREETS) await hop(from, c); if (id !== trip) return; } last = c; describe(c); route.replaceChildren(); const all = spotsOf.get(c.slug) ?? [], l = all.filter(fits), b = L.latLngBounds((l.length ? l : all).map((p) => [p.lat, p.lng])); if (!b.isValid()) return idle(() => map.setView([c.lat, c.lng], 11)); fly(b, now); if (map.getBoundsZoom(b, false, [60, 60]) < DEEP) map.once('moveend', () => { if (id === trip) map.setView([c.lat, c.lng], 11.5); });
}
const closer = () => { const x = el('button', '×', 'shut'); x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.onclick = () => { shut(); mark(''); paint(); }; return x; };
function describe(c) {
  const l = spotsOf.get(c.slug) ?? [], shown = l.filter(fits), v = l.filter((p) => p.veg).length, body = el('div', '', 'card-body'), go = el('a', `Open the ${c.name} guide`, 'btn'), ol = el('ol'); go.href = c.href; card.replaceChildren(closer());
  { const i = el('img'); i.src = `/art/posters/${c.slug}-s.webp`; i.alt = ''; i.width = 96; i.height = 128; card.append(i); }
  body.append(el('small', c.country), el('h3', c.name), el('p', v === l.length ? `${l.length} spots, all fully vegan.` : `${l.length} spots, ${v || 'none'} fully vegan.`));
  for (const p of (shown.length ? shown : l).slice(0, innerWidth > 800 ? 5 : 3)) { const li = el('li'), b = el('button'); b.type = 'button'; b.append(el('i', String(p.rank), p.rank === 1 ? 'first' : ''), el('span', p.name), el('small', craving ? p.dishes.find((d) => craving.test.test(normalize(d))) ?? p.dishes[0] : p.dishes[0])); b.onclick = () => show(p); li.append(b); ol.append(li); } card.append(body, ol, go); card.hidden = false;
}
async function show(p, move = false) {
  const id = ++trip; arrive(); await ready; if (id !== trip) return; chosen = p; city = p.where; last = p.where; mark(`?place=${p.id}#map`); const body = el('div', '', 'card-body'), back = el('button', `All of ${p.where.name}`, 'back'), go = el('a', 'Read our write-up', 'btn'), way = el('a', 'Directions', 'way'), ul = el('ul'); back.type = 'button'; back.onclick = () => visit(p.where, false); go.href = `/spots/${p.id}/`; way.href = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${p.name}, ${p.where.name}, ${p.where.country}`)}`; way.target = '_blank'; way.rel = 'noopener';
  body.append(back, el('h3', p.name), el('p', `No. ${p.rank} in ${p.where.name}. ${p.veg ? 'Fully vegan' : 'Vegan-friendly'}, ${['', 'cheap eats', 'mid-range', 'a splurge'][p.price]}${me ? `, ${far(away(me, p))} away` : ''}.`)); ul.append(...p.dishes.slice(0, 4).map((d) => el('li', d))); card.replaceChildren(closer(), body, ul, go, way); card.hidden = false;
  if (move || !map.getBounds().pad(-0.1).contains([p.lat, p.lng]) || map.getZoom() < DEEP) { route.replaceChildren(); fly(L.latLngBounds([[p.lat - 0.004, p.lng - 0.006], [p.lat + 0.004, p.lng + 0.006]])); } else paint();
}
function crave(text) { craving = text ? matcher(text) : null; const b = $('#dish'); b.hidden = !craving; b.textContent = craving ? `${craving.name} ×` : ''; b.setAttribute('aria-label', craving ? `Stop looking for ${craving.name}` : ''); }
function around(o) { const l = places.filter(fits).map((p) => [away(o, p), p]).sort((a, b) => a[0] - b[0]).slice(0, 8), near = l.filter((x) => x[0] < Math.max(6, l[0]?.[0] * 2.2)); if (!l.length) { tell('Nothing matches those choices.'); return; } shut(); near[0][1].where && (last = near[0][1].where); fly(L.latLngBounds([[o.lat, o.lng], ...near.map(([, p]) => [p.lat, p.lng])])); map.once('moveend', () => tell(`Closest to you: ${near[0][1].name}, ${far(near[0][0])} away`)); }
let dot; $('#near').onclick = () => { trip++; arrive(); if (!navigator.geolocation) return tell('This browser cannot share where you are. Search for your city instead.'); tell('Finding you…'); navigator.geolocation.getCurrentPosition(async ({ coords }) => { me = { lat: coords.latitude, lng: coords.longitude }; await Promise.all([ready, loaded]); dot ??= L.marker([me.lat, me.lng], { interactive: false, keyboard: false, zIndexOffset: 9000, icon: L.divIcon({ className: 'me', iconSize: [22, 22] }) }).addTo(map); dot.setLatLng([me.lat, me.lng]); around(me); }, () => { tell('Your browser did not share where you are. Search for your city instead.'); $('#map-search').focus({ preventScroll: true }); }, { timeout: 10000, maximumAge: 300000 }); };
for (const [id, flip] of [['veg', () => (veg = !veg)], ['cheap', () => (cheap = !cheap)]]) $(`#${id}`).onclick = (e) => { e.currentTarget.setAttribute('aria-pressed', String(flip())); Promise.all([ready, loaded]).then(() => { if (city && !chosen) describe(city); paint(); }); };
$('#dish').onclick = () => { crave(''); for (const i of document.querySelectorAll('.seek input')) i.value = ''; if (city && !chosen) describe(city); paint(); }; $('#out').onclick = () => { trip++; shut(); mark(''); idle(() => world()); };

/* ---- search: a city, a spot, a dish, or "ramen in Tokyo" ---- */
const best = (l, t, k) => l.map((x) => [x.key === t ? 0 : x.key.startsWith(t) ? 1 : x.key.includes(` ${t}`) ? 2 : 9, x]).filter((x) => x[0] < 9).sort((a, b) => a[0] - b[0] || (a[1].total ? (order.get(a[1].slug) ?? 99) - (order.get(b[1].slug) ?? 99) : a[1].rank - b[1].rank) || a[1].name.length - b[1].name.length).slice(0, k).map((x) => x[1]);
const count = (c, d) => { const m = matcher(d); return places.filter((p) => (!c || p.city === c.slug) && m.test.test(p.menu)).length; }, plural = (n) => `${n.toLocaleString('en')} ${n === 1 ? 'spot' : 'spots'}`;
function offersFor(raw) {
  const t = normalize(raw).replace(/\s+/g, ' '), o = []; if (!t) return o; const near = t.match(/^(.+?) (?:near me|nearby|near by)$/), both = near ? null : t.match(/^(.+?) (?:in|near|at) (.+)$/), tail = both ? null : cities.filter((c) => t.endsWith(` ${c.key}`)).sort((a, b) => b.key.length - a.key.length)[0];
  if (near) o.push({ name: `${near[1]} near me`, note: 'closest first', go: () => { crave(near[1]); $('#near').click(); } });
  const known = (d) => CRAVINGS.some(([n, w]) => normalize(n) === d || w.split('|').some((x) => x === d || `${x}s` === d)), words = t.split(' '), cut = words.findIndex((_, i) => i && known(words.slice(0, i).join(' ')) && best(cities, words.slice(i).join(' '), 1).length);
  const pair = both ? [both[1], best(cities, both[2], 2)] : tail ? [t.slice(0, -tail.key.length - 1), [tail]] : cut > 0 ? [words.slice(0, cut).join(' '), best(cities, words.slice(cut).join(' '), 12).filter((c) => count(c, words.slice(0, cut).join(' '))).slice(0, 4)] : null; if (pair) for (const c of pair[1]) { const n = count(c, pair[0]); if (n) o.push({ name: `${matcher(pair[0]).name} in ${c.name}`, note: plural(n), go: () => { crave(pair[0]); visit(c); } }); else o.push({ name: c.name, note: `no ${pair[0]} on our list`, go: () => { crave(''); visit(c); } }); }
  o.push(...best(cities, t, 4).filter((c) => !pair?.[1].includes(c)).map((c) => ({ name: c.name, note: c.country, go: () => { crave(''); visit(c); } }))); const d = CRAVINGS.filter(([n, w]) => normalize(n).startsWith(t) || w.split('|').some((x) => x.startsWith(t))).slice(0, 2).map(([n]) => n); if (!d.length && !o.length && t.length > 2 && count(null, t)) d.push(raw.trim());
  o.push(...d.map((n) => ({ name: n, note: places.length ? plural(count(null, n)) : 'on the menu', go: () => { trip++; crave(n); shut(); arrive(); Promise.all([ready, loaded]).then(() => (me ? around(me) : (idle(() => world()), paint()))); } }))); if (t.length > 1) o.push(...best(places, t, 5).map((p) => ({ name: p.name, note: p.where.name, go: () => show(p, true) }))); return o.slice(0, 8);
}
for (const form of document.querySelectorAll('.seek')) {
  const q = form.querySelector('input'), box = form.querySelector('.suggestions'); let offers = [], at = -1;
  const hide = () => { box.hidden = true; at = -1; q.setAttribute('aria-expanded', 'false'); q.removeAttribute('aria-activedescendant'); };
  const think = () => { offers = offersFor(q.value); at = -1; q.removeAttribute('aria-activedescendant'); if (!q.value.trim()) return hide(); box.replaceChildren(...(offers.length ? offers.map((o, i) => { const d = el('div', o.name); d.id = `${box.id}-${i}`; d.setAttribute('role', 'option'); d.setAttribute('aria-selected', 'false'); d.append(el('small', o.note)); d.onpointerdown = (e) => { e.preventDefault(); take(i); }; return d; }) : [el('p', places.length ? `Nothing for “${q.value.trim()}”. Try a city or a dish.` : 'Loading the list…')])); box.hidden = false; q.setAttribute('aria-expanded', 'true'); };
  const take = (i) => { const o = offers[i]; if (!o) return; q.value = o.name; hide(); q.blur(); o.go(); };
  q.oninput = think; q.onfocus = () => { if (q.value) think(); }; q.onblur = hide; loaded.then(() => { if (document.activeElement === q && q.value) think(); });
  q.onkeydown = (e) => { if (e.key === 'Escape') hide(); const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); if (box.hidden) think(); if (!offers.length) return; at = at < 0 ? (d > 0 ? 0 : offers.length - 1) : (at + d + offers.length) % offers.length; [...box.children].forEach((x, i) => x.setAttribute('aria-selected', String(i === at))); q.setAttribute('aria-activedescendant', `${box.id}-${at}`); box.children[at].scrollIntoView({ block: 'nearest' }); };
  form.onsubmit = (e) => { e.preventDefault(); loaded.then(() => { if (!q.value.trim()) return arrive(); if (at < 0 || !offers.length) offers = offersFor(q.value); if (offers.length) take(Math.max(0, at)); else think(); }); };
}
const ask = new URLSearchParams(location.search); if (bySlug.has(ask.get('city'))) visit(bySlug.get(ask.get('city')), true); else if (ask.get('place')) loaded.then(() => { const p = ids.get(ask.get('place')); if (p) show(p, true); });
