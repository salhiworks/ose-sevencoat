import type { Attributes } from '@profitstudio/online-store-engine';
import type { SeedProduct, StoreSeed } from '@profitstudio/online-store-engine/demo';

const pic = (name: string, alt: string, width = 1600, height = 2000) => ({ url: `/pictures/${name}-${width}.webp`, alt, width, height });
type Shot = [name: string, alt: string, width?: number, height?: number];
type Size = [number, number];
interface One { name?: string; look: string; cut?: Size; high: number; wide: number; price: number; compareAt?: number; stock: number; weight: number; shots?: Shot[]; surface?: string }
interface Piece { slug: string; code: string; title: string; subtitle: string; description: string; made: string; use: string; care: string; option?: 'Finish' | 'Shape' | 'Glaze'; ones: One[]; shots?: Shot[] }

const key = (o: One) => (o.name ? `-${o.name.toLowerCase()}` : ''), shot = ([n, alt, w = 1600, h = 2400]: Shot) => pic(n, alt, w, h);
/** The two pictures of a piece that the shop is built on: alone, and its surface close up. */
const pair = (slug: string, o: One): Attributes => (o.cut ? { alone: pic(`alone-${slug}${key(o)}`, '', ...o.cut), surface: pic(`surface-${o.surface ?? `${slug}${key(o)}`}`, '', 1500, 2000) } : {});
const piece = (p: Piece): SeedProduct => {
  const many = p.option && p.ones.length > 1 ? p.option : null, first = p.ones[0]!;
  return {
    slug: p.slug, title: p.title, subtitle: p.subtitle, description: p.description, productType: 'piece',
    attributes: { made: p.made, use: p.use, care: p.care, ...(many ? {} : pair(p.slug, first)) },
    options: many ? [{ name: many, values: p.ones.map((o) => o.name!), ...(first.cut ? { valueMeta: { values: p.ones.map((o) => ({ value: o.name!, ...pair(p.slug, o) })) } } : {}) }] : [],
    variants: p.ones.map((o, i) => ({ options: many ? [o.name!] : [], price: o.price, ...(o.compareAt ? { compareAt: o.compareAt } : {}), stock: o.stock, sku: `SC-${p.code}${many ? `-${i + 1}` : ''}`, weightGrams: o.weight, attributes: { high: o.high, wide: o.wide } })),
    media: [...p.ones.flatMap((o) => [...(o.cut ? [pic(`${p.slug}${key(o)}`, o.look)] : []), ...(o.shots ?? []).map(shot)].map((m) => ({ ...m, ...(many ? { option: { name: many, value: o.name! } } : {}) }))), ...(p.shots ?? []).map(shot)],
  };
};
const CLOTH = 'Wipe it with a damp cloth. No dishwasher';

export default {
  settings: {
    storeName: 'Sevencoat', contactEmail: 'hello@sevencoat.example', currency: 'GBP', locale: 'en-GB', timeZone: 'Europe/London', originCountry: 'GB',
    pickupEnabled: true, pickupName: 'The workshop', pickupAddress: '14 Example Yard, London E8 0AA', pickupInstructions: 'Wednesday to Saturday, 12 to 18. Ring the bell twice.', acceptingOrders: 'open', lowStockThreshold: 3,
    taxEnabled: true, pricesIncludeTax: true, taxLabel: 'VAT',
  },
  zones: [
    { name: 'United Kingdom', areas: [{ country: 'GB' }], rates: [{ name: 'Packed in wool', kind: 'flat', amount: 690, freeOver: 15000, estimateMinDays: 2, estimateMaxDays: 4 }, { name: 'Next working day', kind: 'flat', amount: 1400, estimateMinDays: 1, estimateMaxDays: 1 }] },
  ],
  taxRates: [{ country: 'GB', ratePpm: 200000, label: 'VAT', appliesToShipping: true }],
  paymentMethods: [{ code: 'bank_transfer', enabled: true, instructions: 'Use your order number as the reference. This is a demo: do not send money.' }, { code: 'pay_at_pickup', enabled: true }],
  products: [
    piece({ slug: 'deep-vase', code: 'DEEP', title: 'Deep vase', subtitle: 'Cobalt over black', description: 'The blue goes on thick and wet, then gets sanded until the black looks through. Tall enough for a real branch.', made: 'Lacquer on turned wood, metal lining', use: 'Holds water', care: CLOTH,
      ones: [{ look: 'A tall round vase in deep cobalt blue with black veins', cut: [686, 1770], high: 38, wide: 15, price: 24000, stock: 6, weight: 1900 }], shots: [['deep-orchid', 'The vase on a dark bench with green branches and white orchids'], ['deep-near', 'White orchids in the neck of the blue vase'], ['deep-foot', 'The lower half of the vase on a dark table'], ['deep-neck', 'The neck of the vase, close up']] }),
    piece({ slug: 'bottle-vase', code: 'BOTTLE', title: 'Bottle vase', subtitle: 'In five finishes', description: 'One shape, turned again and again. Only the last coats are different. Lovely with a single stem, or with nothing.', made: 'Lacquer on turned wood, metal lining', use: 'Holds water, for one stem', care: CLOTH, option: 'Finish',
      ones: [
        { name: 'Gold', look: 'A bottle-shaped vase with gold leaf over dark brown', cut: [606, 1778], high: 32, wide: 11, price: 18500, stock: 4, weight: 720 },
        { name: 'Blue', look: 'A bottle-shaped vase in dark blue lacquer', cut: [610, 1774], high: 32, wide: 11, price: 14500, stock: 11, weight: 720 },
        { name: 'Silver', look: 'A bottle-shaped vase in brushed silver', cut: [618, 1778], high: 32, wide: 11, price: 16500, stock: 7, weight: 740 },
        { name: 'Red', look: 'A bottle-shaped vase in dark red lacquer', cut: [610, 1778], high: 32, wide: 11, price: 14500, stock: 9, weight: 720 },
        { name: 'Black', look: 'A bottle-shaped vase in glossy black lacquer', cut: [609, 1765], high: 32, wide: 11, price: 13500, stock: 15, weight: 720 },
      ], shots: [['bottles', 'Five bottle vases in a row: blue, gold, silver, red and black', 2400, 1828]] }),
    piece({ slug: 'capsule-vase', code: 'CAPSULE', title: 'Capsule vase', subtitle: 'In three finishes', description: 'Round at both ends and heavier than it looks. The colour gets darker towards the foot.', made: 'Lacquer on turned wood, metal lining', use: 'Holds water', care: CLOTH, option: 'Finish',
      ones: [
        { name: 'Red', look: 'A capsule-shaped vase in red lacquer that darkens towards the foot', cut: [565, 1422], high: 26, wide: 10, price: 15500, stock: 8, weight: 980, shots: [['capsule-red-branch', 'The red vase on an old bench with a long curly branch and white roses', 1600, 2103], ['capsule-red-near', 'A white rose leaning over the red vase', 1600, 2869]] },
        { name: 'Blue', look: 'A capsule-shaped vase in blue lacquer that darkens towards the foot', cut: [605, 1501], high: 26, wide: 10, price: 15500, stock: 5, weight: 980, shots: [['capsule-blue-branch', 'The blue vase with a curly branch and white roses', 1600, 2713], ['capsule-blue-near', 'A white flower beside the blue vase', 1600, 2747]] },
        { name: 'Green', look: 'A capsule-shaped vase in green lacquer with a dark foot', cut: [671, 1678], high: 26, wide: 10, price: 15500, stock: 2, weight: 980, shots: [['capsule-green-branch', 'The green vase on an old bench with a thin branch', 1600, 1865], ['capsule-green-near', 'White flowers in the neck of the green vase', 1600, 902]] },
      ], shots: [['capsule-two', 'A red and a blue capsule vase on white steps', 1600, 2609]] }),
    piece({ slug: 'gold-jug', code: 'JUG', title: 'Gold jug', subtitle: 'Gold leaf over black', description: 'Torn pieces of gold leaf, pressed into black lacquer while it is still sticky. No two tear the same way.', made: 'Lacquer and gold leaf on wood', use: 'For dried stems, or on its own', care: 'Dust it with a soft brush. Never polish it',
      ones: [{ look: 'A slim black jug with a tall handle and torn gold leaf', cut: [405, 1774], high: 40, wide: 10, price: 32000, stock: 3, weight: 1300 }], shots: [['jug-gold', 'Gold leaf on the belly of the jug, close up'], ['jug-handle', 'The neck and handle of the black jug'], ['jug-lying', 'The jug lying on its side', 1600, 1067]] }),
    piece({ slug: 'birch-vase', code: 'BIRCH', title: 'Birch vase', subtitle: 'White over charcoal', description: 'A straight tube that looks like a tree in the snow. Wide enough for a whole garden bunch.', made: 'Lacquer on bamboo, metal lining', use: 'Holds water', care: CLOTH,
      ones: [{ look: 'A straight vase with a white surface like birch bark, dark towards the foot', cut: [776, 1772], high: 24, wide: 11, price: 17500, stock: 9, weight: 1150 }], shots: [['birch-near', 'Green hydrangeas and bare branches in the vase'], ['birch-flowers', 'The vase with branches on a dark bench'], ['birch-rim', 'The black inside and the rough white rim', 1600, 1067]] }),
    piece({ slug: 'net-vase', code: 'NET', title: 'Net vase', subtitle: 'Silver thread on matte black', description: 'Lacquer dripped from a brush until it makes a net. Six flat sides, so it never rolls away.', made: 'Lacquer on wood, metal lining', use: 'Holds water, for one branch', care: CLOTH, option: 'Shape',
      ones: [
        { name: 'Flared', look: 'A flared black vase with a silver net pattern, holding a branch with red flowers', cut: [1400, 1716], high: 28, wide: 14, price: 19500, stock: 5, weight: 1250, surface: 'net-vase' },
        { name: 'Slim', look: 'A slim black vase with a silver net pattern, holding one stem with red flowers', cut: [452, 1954], high: 34, wide: 7, price: 12500, stock: 12, weight: 760, surface: 'net-vase' },
      ], shots: [['net-flower', 'A red flower hanging from the rim of the black vase', 1600, 1067], ['net-near', 'Red flowers on a rough branch in the vase', 1600, 1067], ['net-bowl', 'The same net pattern on a black bowl', 1600, 1067]] }),
    piece({ slug: 'pond-bowl', code: 'POND', title: 'Pond bowl', subtitle: 'Moss green and copper', description: 'Two ponds that met. For fruit, for keys, or for everything that lands on the table.', made: 'Lacquer on moulded linen', use: 'For dry things and whole fruit', care: CLOTH,
      ones: [{ look: 'A green bowl shaped like two joined ponds, with a mottled outside', cut: [1400, 1136], high: 8, wide: 32, price: 21000, stock: 7, weight: 640 }], shots: [['pond-near', 'The two curves of the bowl from close by'], ['pond-side', 'The bowl from the side', 1600, 1067], ['pond-curve', 'The inside of the bowl', 1600, 1067]] }),
    piece({ slug: 'moon-plate', code: 'MOON', title: 'Moon plate', subtitle: 'White, burst open over black', description: 'The top coat shrinks faster than the one below and tears into craters. We only decide when to stop.', made: 'Lacquer on moulded linen', use: 'For the wall or a table. Not for hot food', care: CLOTH,
      ones: [{ look: 'A round white plate with black patches, like a full moon', cut: [1400, 1405], high: 34, wide: 34, price: 18500, stock: 2, weight: 820 }], shots: [['moon-near', 'White and black craters in the lacquer, very close', 1600, 2395], ['moon-other', 'Another moon plate, with its dark side in the middle', 1600, 1069]] }),
    piece({ slug: 'star-plate', code: 'STAR', title: 'Star plate', subtitle: 'Midnight blue with silver', description: 'A piece of sky with its lines still on it. Hang it where you can see it from bed.', made: 'Lacquer and silver powder on moulded linen', use: 'For the wall or a table. Not for hot food', care: CLOTH,
      ones: [{ look: 'A round dark blue plate with constellations in silver', cut: [1400, 1401], high: 34, wide: 34, price: 19500, stock: 6, weight: 820 }], shots: [['stars-near', 'Silver dots joined by lines on rough dark blue', 1600, 1067], ['stars-map', 'Small constellations on dark lacquer', 1600, 1067]] }),
    piece({ slug: 'clover-tray', code: 'CLOVER', title: 'Clover tray', subtitle: 'Silver white over black', description: 'Four circles, one tray. Carries a pot and three cups, and looks better the emptier it gets.', made: 'Lacquer on moulded linen', use: 'For serving. Hot pots need a mat', care: CLOTH,
      ones: [{ look: 'A tray made of four joined circles, white with black patches', cut: [1400, 1400], high: 42, wide: 42, price: 26000, stock: 4, weight: 1400 }], shots: [['clover-edge', 'One round corner of the tray against a pale wall'], ['clover-near', 'The dark edge where two circles meet'], ['clover-side', 'The thin edge of the tray, seen from the side']] }),
    piece({ slug: 'small-box', code: 'BOX', title: 'Small box', subtitle: 'In four finishes', description: 'For tea leaves, rings, or the last good truffle. The lid closes with a soft pop.', made: 'Lacquer on turned wood, brass rim', use: 'For dry things', care: CLOTH, option: 'Finish',
      ones: [
        { name: 'Red', look: 'The round lid of a small red box', cut: [1148, 1149], high: 6, wide: 9, price: 6800, stock: 21, weight: 180 },
        { name: 'Blue', look: 'The round lid of a small blue box', cut: [1144, 1142], high: 6, wide: 9, price: 6800, stock: 17, weight: 180, shots: [['box-open', 'The blue box open, its lid beside it', 1600, 1069], ['box-blue-side', 'The closed blue box from the side', 1600, 1069]] },
        { name: 'Teal', look: 'The round lid of a small teal box with a net of raised lines', cut: [1167, 1168], high: 6, wide: 9, price: 6800, stock: 13, weight: 180, shots: [['box-teal-side', 'The closed teal box from the side', 1600, 1069]] },
        { name: 'Patina', look: 'The round lid of a small box, teal and black like old copper', cut: [1149, 1149], high: 6, wide: 9, price: 7200, stock: 0, weight: 180, shots: [['box-patina-side', 'The closed patina box from the side', 1600, 1069]] },
      ], shots: [['box-red-blue', 'A red and a blue box, one on black and one on white', 1600, 2395], ['box-four', 'Four small boxes: red, teal, blue and patina', 2400, 1603]] }),
    piece({ slug: 'pewter-saucer', code: 'SAUCER', title: 'Pewter saucer', subtitle: 'Hammered by hand', description: 'Every dent is one tap. A cup stands still on it and the light does not.', made: 'Pewter, without a coating', use: 'For a cup, a ring or a candle', care: 'Wash it by hand and dry it', option: 'Shape',
      ones: [
        { name: 'Round', look: 'A round pewter saucer with hammered facets', cut: [1400, 1408], high: 13, wide: 13, price: 3200, stock: 34, weight: 160 },
        { name: 'Square', look: 'A square pewter saucer with small hammered facets', cut: [1400, 1374], high: 13, wide: 13, price: 3400, stock: 28, weight: 170 },
      ], shots: [['saucer-tea', 'A white cup of tea on a pewter saucer'], ['saucer-near', 'Light on the hammered facets'], ['saucer-corner', 'The raised corner of a square saucer']] }),
    piece({ slug: 'clay-teapot', code: 'POT', title: 'Clay teapot', subtitle: 'For two small cups', description: 'Bare clay, inside and out. It remembers the tea, so choose one kind and stay with it.', made: 'Dark red clay, no glaze', use: 'Holds 180 ml', care: 'Rinse it with hot water. No soap',
      ones: [{ look: '', high: 9, wide: 14, price: 8800, stock: 10, weight: 260 }], shots: [['teapot-dark', 'A dark red clay teapot on a metal tray in evening light', 1600, 2397], ['teapot-above', 'The teapot and a cup of tea from above, on linen'], ['teapot-table', 'The teapot on a stone block beside two white cups', 2400, 1600]] }),
    piece({ slug: 'cup-and-saucer', code: 'CUP', title: 'Cup and saucer', subtitle: 'In three glazes', description: 'Three sips and it is empty, so the tea is always hot. The saucer is lacquer and does not clatter.', made: 'Porcelain or stoneware, saucer in lacquer', use: 'Holds 70 ml', care: 'Wash it by hand', option: 'Glaze',
      ones: [
        { name: 'White', look: '', high: 6, wide: 11, price: 3600, stock: 40, weight: 190, shots: [['cups-white', 'White cups on black saucers in a row, steam rising', 2400, 1600], ['cups-white-saucer', 'White cups on black saucers with a silver pattern', 1600, 1067], ['cups-white-table', 'A white teapot and three cups on a dark woven cloth', 2400, 1600]] },
        { name: 'Red', look: '', high: 6, wide: 11, price: 3900, stock: 18, weight: 190, shots: [['cups-red', 'Three dark red cups on red lacquer saucers', 2400, 1350]] },
        { name: 'Green', look: '', high: 7, wide: 12, price: 3900, stock: 22, weight: 230, shots: [['cups-green', 'Three green stoneware cups on a dark wooden table', 2400, 1600], ['cups-green-near', 'A green cup on a shining dark saucer, close up', 1600, 1067], ['cups-green-row', 'Four green cups in a row, seen from the side', 2400, 1600]] },
      ] }),
  ],
  collections: [
    { slug: 'all', position: 1, title: 'Everything', description: 'Fourteen pieces. Every one of them looks a little different from its picture.', products: ['deep-vase', 'moon-plate', 'gold-jug', 'pond-bowl', 'bottle-vase', 'clay-teapot', 'small-box', 'capsule-vase', 'clover-tray', 'birch-vase', 'cup-and-saucer', 'star-plate', 'net-vase', 'pewter-saucer'] },
    { slug: 'vases', position: 2, title: 'Vases', description: 'From one stem to half a garden.', products: ['deep-vase', 'bottle-vase', 'gold-jug', 'capsule-vase', 'net-vase', 'birch-vase'] },
    { slug: 'bowls-and-plates', position: 3, title: 'Bowls and plates', description: 'For the table, or for the wall above it.', products: ['pond-bowl', 'moon-plate', 'star-plate', 'clover-tray', 'pewter-saucer'] },
    { slug: 'for-tea', position: 4, title: 'For tea', description: 'Small cups, slow afternoons.', products: ['clay-teapot', 'cup-and-saucer', 'pewter-saucer', 'small-box', 'clover-tray'] },
    { slug: 'blue', position: 5, title: 'Only blue', description: 'Cobalt, teal and midnight.', products: ['deep-vase', 'star-plate', 'capsule-vase', 'bottle-vase', 'small-box'] },
    { slug: 'under-100', position: 6, title: 'Under £100', description: 'Easy to give, hard to give away.', products: ['small-box', 'clay-teapot', 'cup-and-saucer', 'pewter-saucer'] },
  ],
  demoOrders: { count: 48, country: 'GB', cities: ['London', 'Bristol', 'Leeds', 'Edinburgh'], postcodes: ['E8 3PN', 'BS1 4DJ', 'LS1 5AS', 'EH1 1YZ'] },
} satisfies StoreSeed;
