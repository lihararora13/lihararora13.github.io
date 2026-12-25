// Every spot, small enough to search in the browser: [id, name, city slug, rank, vegan, price, area, lat, lng, cuisine[], dishes[]]
import { getCollection } from 'astro:content';
export async function GET() {
  const spots = (await getCollection('restaurants')).sort((a, b) => a.data.rank - b.data.rank);
  return new Response(JSON.stringify(spots.map(({ id, data: d }) => [id.replace(/\.mdx?$/, ''), d.name, d.city, d.rank, d.veganStatus === 'all-vegan' ? 1 : 0, d.price, d.neighborhood, +d.lat.toFixed(5), +d.lng.toFixed(5), d.cuisine, d.whatToOrder])), { headers: { 'Content-Type': 'application/json' } });
}
