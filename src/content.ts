import type { Picture } from '@profitstudio/online-store-engine/react';

const p = (...paragraphs: string[]) => paragraphs.map((text) => [{ text }]);
const pic = (name: string, alt: string, width = 1600, height = 2400, more: Partial<Picture> = {}): Picture => ({ url: `/pictures/${name}-${width}.webp`, alt, width, height, ...more });
const SAMPLE = 'This is sample text for a demo shop. Replace it with your own before you sell anything.';

export default {
  sections: {
    header: { links: [{ href: '/collections/all', label: 'Everything' }, { href: '/collections/vases', label: 'Vases' }, { href: '/collections/bowls-and-plates', label: 'Bowls and plates' }, { href: '/collections/for-tea', label: 'For tea' }, { href: '/collections/under-100', label: 'Under £100' }] },
    wall: {
      title: 'Lacquer, seven coats deep', action: { href: '/collections/vases', label: 'See the vases' },
      pieces: [{ product: 'deep-vase' }, { product: 'gold-jug' }, { product: 'birch-vase' }, { product: 'bottle-vase', finish: 'Red' }, { product: 'capsule-vase', finish: 'Green' }],
    },
    shelf: { title: 'On the shelf now', action: { href: '/collections/all', label: 'See everything' }, products: ['moon-plate', 'capsule-vase', 'pond-bowl', 'small-box', 'gold-jug', 'star-plate', 'net-vase', 'clover-tray'] },
    finishes: { title: 'One bottle, five finishes', body: 'The shape is always the same. The last coats never are.', product: 'bottle-vase' },
    tea: {
      title: 'Tea for two, or for nobody else', body: 'Small cups, bare clay and saucers that do not clatter.', action: { href: '/collections/for-tea', label: 'Shop for tea' },
      wide: pic('tea-table', 'A clay teapot and small cups on a dark table', 2400, 1600), tall: pic('tea-steam', 'Steam rising from a small cup of tea in evening light'),
    },
    surfaces: { title: 'Choose with your nose against it', body: 'Every surface leads to its piece.', collection: 'all' },
    branch: { title: 'With a branch in it', rooms: [
      { product: 'deep-vase', picture: pic('deep-orchid', 'The deep blue vase on a dark bench with green branches and white orchids') },
      { product: 'birch-vase', picture: pic('birch-flowers', 'The birch vase with bare branches on a dark bench') },
      { product: 'capsule-vase', finish: 'Red', picture: pic('capsule-red-branch', 'The red capsule vase with a long curly branch and white roses', 1600, 2093) },
    ] },
    about: {
      title: 'Lacquer takes its time', picture: pic('jug-gold', 'Torn gold leaf on black lacquer, close up'),
      body: p('A coat goes on. It hardens, it gets sanded, and the next one goes on. We do that seven times, and that is most of our job.', 'The colour does not sit on top. It sits between the coats, which is why it looks deep, and why it changes when you walk past.', 'We keep fourteen pieces in the shop. No two come out the same, so the one you get differs a little from its picture.', SAMPLE),
    },
    promises: { delivery: 'Free delivery over £150, in 2 to 4 days', returns: 'Send it back within 30 days', note: 'Made by hand. Yours will differ a little from the picture.' },
    delivery: { title: 'Delivery', body: p(SAMPLE, 'Every piece travels in wool, inside two boxes. The United Kingdom takes two to four working days.', 'Delivery is free from £150. Below that it costs £6.90, or £14 for the next working day. You see the exact price before you order.', 'You can also collect it at the workshop.') },
    returns: { title: 'Returns', body: p(SAMPLE, 'Live with it for a while. If it does not feel at home, send it back within 30 days and we refund it.', 'If it arrives broken, send us a photograph. We send another, or your money back if there is no other.') },
    privacy: { title: 'Privacy', body: p(SAMPLE, 'We keep what we need to send your order: your name, address, email and phone number. We do not sell it, and we do not use it for advertising.', 'Your bag stays in your own browser until you order.') },
    terms: { title: 'Terms', body: p(SAMPLE, 'Prices include VAT. An order is accepted when we confirm it by email.', 'Pieces are made by hand, so sizes can differ by a few millimetres and patterns by more.') },
    footer: { line: 'Please touch' },
  },
  aids: {},
  theme: { accent: '#f1f1ee', fonts: 'Light', corners: 'Straight' },
};
