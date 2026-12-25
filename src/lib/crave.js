// What people crave, and how a craving is matched to a spot. Used when the site is built and again in the browser,
// so the counts on the page and the results of a search can never disagree.
export const normalize = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').trim();
/** [what we call it, how it is written on menus] */
export const CRAVINGS = [
  ['Burgers', 'burger|cheeseburger|hamburger'], ['Curry', 'curry|curries|korma'], ['Pizza', 'pizza|pizzetta|pizzeria'], ['Falafel', 'falafel'], ['Cake', 'cake|cheesecake|torte'],
  ['Noodles', 'noodle|udon|soba|chow mein|lo mein'], ['Tacos', 'taco'], ['Dosa', 'dosa'], ['Thali', 'thali'], ['Hummus', 'hummus|houmous'], ['Pasta', 'pasta|spaghetti|lasagne|lasagna|gnocchi|ravioli|carbonara'],
  ['Sushi', 'sushi|maki|nigiri'], ['Dumplings', 'dumpling|gyoza|potsticker|wonton|jiaozi|momo|pierogi'], ['Ramen', 'ramen'], ['Pho', 'pho'], ['Brunch', 'brunch'], ['Burritos', 'burrito'], ['Pancakes', 'pancake|crepe'],
  ['Pad thai', 'pad thai'], ['Banh mi', 'banh mi'], ['Kebab', 'kebab|kebap|doner|gyros|shawarma|seitan doner'], ['Samosa', 'samosa'], ['Ice cream', 'ice cream|gelato|sorbet|soft serve|sundae'], ['Doughnuts', 'doughnut|donut'],
  ['Tempeh', 'tempeh'], ['Croissants', 'croissant'], ['Tiramisu', 'tiramisu'], ['Cinnamon rolls', 'cinnamon roll|cinnamon bun|kanelbulle'], ['Biryani', 'biryani'], ['Laksa', 'laksa'], ['Injera', 'injera|ethiopian'], ['Empanadas', 'empanada'],
  ['Ceviche', 'ceviche'], ['Schnitzel', 'schnitzel'], ['Bibimbap', 'bibimbap'], ['Arepas', 'arepa'],
];
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** A known craving matches every way it is written; anything else typed matches from the start of a word. */
export function matcher(text) {
  const q = normalize(text), known = CRAVINGS.find(([name, ways]) => normalize(name) === q || ways.split('|').includes(q) || ways.split('|').some((w) => w + 's' === q));
  return known ? { name: known[0], test: new RegExp(`\\b(?:${known[1]})(?:e?s)?\\b`) } : { name: text.trim(), test: new RegExp(`\\b${escape(q)}`) };
}
export const menuOf = (s) => normalize([s.name, ...s.cuisine, ...s.dishes].join(' ; '));
