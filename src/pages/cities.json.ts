import { getCollection } from 'astro:content';
export async function GET() {
  const cities = await getCollection('cities', c => c.data.status === 'live');
  return Response.json(cities.map(c => c.id.replace(/\.mdx?$/, '')));
}
