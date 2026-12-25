// Each city with the dish on its poster, worked out once for the whole build.
import { getCollection } from 'astro:content';
import { cityDish, served, shareOf } from './art.js';
const id = (e) => e.id.replace(/\.mdx?$/, '');
let once;
export const dishes = () => (once ??= (async () => {
  const spots = (await getCollection('restaurants')).map(({ data: d }) => ({ city: d.city, name: d.name, cuisine: d.cuisine, dishes: d.whatToOrder })), share = shareOf(spots), by = Map.groupBy(spots, (s) => s.city);
  return new Map((await getCollection('cities')).map((c) => { const l = by.get(id(c)) ?? [], dish = cityDish(l, share, c.data.country); return [id(c), { dish, n: served(l)[dish] ?? 0 }]; }));
})());
