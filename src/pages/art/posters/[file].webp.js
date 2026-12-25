// Every city's poster is drawn while the site is built, so a new city has one from its first day.
import { getCollection } from 'astro:content';
import { linesOf } from '../../../lib/art.js';
import { dishes } from '../../../lib/cities.js';
import { posterOf } from '../../../../art/posters.mjs';
const id = (e) => e.id.replace(/\.mdx?$/, ''), drawn = new Map();
export async function getStaticPaths() {
  const menu = await dishes();
  return (await getCollection('cities')).flatMap((c) => { const city = { slug: id(c), country: c.data.country, lat: c.data.lat, dish: menu.get(id(c)).dish, long: Math.max(...linesOf(c.data.title).map((l) => l.length)) }; return [['', 'large'], ['-s', 'small']].map(([tail, size]) => ({ params: { file: city.slug + tail }, props: { city, size } })); });
}
export async function GET({ props: { city, size } }) {
  let p = drawn.get(city.slug); if (p) drawn.delete(city.slug); else drawn.set(city.slug, (p = posterOf(city)));
  return new Response((await p)[size], { headers: { 'Content-Type': 'image/webp' } });
}
