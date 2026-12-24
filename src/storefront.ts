import { collectionRef, defineStorefront, group, image, link, list, number, productRef, richText, text } from '@profitstudio/online-store-engine/storefront';

const plainPage = (label: string) => ({ kind: 'section' as const, label, fields: {
  title: text({ label: 'Title', max: 60, required: true }),
  body: richText({ label: 'Text', max: 6000, marks: ['bold', 'italic', 'link'] }),
} });
const goTo = (label: string, labelMax = 28) => link({ label, allow: ['internal'], labelMax });
const alone = (label: string) => image({ label, aspect: '3:4', minWidth: 400, alt: 'optional', help: 'The piece with a transparent background (PNG or WebP), cut off right at its edges. Without it, the first picture is shown.' });
const surface = (label: string) => image({ label, aspect: '3:4', minWidth: 900, alt: 'optional', help: 'The surface of this finish, so close that no edge of the piece can be seen.' });
const finish = text({ label: 'Finish or shape', max: 40, help: 'Exactly as in the product. Leave it empty for a piece that comes in one finish.' });

export default defineStorefront({
  id: 'sevencoat', name: 'Sevencoat', engine: '^1.0.0-alpha.0', contract: '1.0.0', contentVersion: 1,
  sections: {
    header: { kind: 'section', label: 'Menu', fields: {
      links: list(link({ label: 'Link', allow: ['internal'], labelMax: 20 }), { label: 'Links', min: 1, max: 5 }),
    } },
    wall: { kind: 'section', label: 'First screen', fields: {
      title: text({ label: 'Title', max: 50, required: true }), action: goTo('Button'),
      pieces: list(group({ product: productRef({ label: 'Piece', required: true }), finish }), { label: 'Pieces, the large one first', min: 1, max: 5, help: 'Each stands in front of its own surface. It needs both pictures: alone, and its surface.' }),
    } },
    shelf: { kind: 'section', label: 'Pieces on the first page', fields: {
      title: text({ label: 'Title', max: 50, required: true }), action: goTo('Link beside the title', 24),
      products: list(productRef({ label: 'Piece', required: true }), { label: 'Pieces', min: 1, max: 8 }),
    } },
    finishes: { kind: 'section', label: 'One piece, every finish', fields: {
      title: text({ label: 'Title', max: 50, required: true }), body: text({ label: 'Text', max: 160, multiline: true }),
      product: productRef({ label: 'Piece', required: true, help: 'One that comes in several finishes, each with a picture of the piece alone.' }),
    } },
    tea: { kind: 'section', label: 'One group, in two photographs', fields: {
      title: text({ label: 'Title', max: 50, required: true }), body: text({ label: 'Text', max: 160, multiline: true }), action: goTo('Button'),
      wide: image({ label: 'Wide picture, dark in its upper left corner', aspect: '3:2', minWidth: 1600, alt: 'required' }), tall: image({ label: 'Upright picture', aspect: '2:3', minWidth: 1200, alt: 'required' }),
    } },
    surfaces: { kind: 'section', label: 'Shop by surface', fields: {
      title: text({ label: 'Title', max: 50, required: true }), body: text({ label: 'Text', max: 160, multiline: true }), collection: collectionRef({ label: 'Pieces from this collection', required: true, help: 'Every finish that has a picture of its surface is shown.' }),
    } },
    branch: { kind: 'section', label: 'Pieces in use', fields: {
      title: text({ label: 'Title', max: 50, required: true }),
      rooms: list(group({ product: productRef({ label: 'Piece', required: true }), finish, picture: image({ label: 'Picture', aspect: '3:4', minWidth: 1200, alt: 'required', required: true }) }), { label: 'Pictures', min: 1, max: 3 }),
    } },
    about: { kind: 'section', label: 'About page', fields: {
      title: text({ label: 'Title', max: 60, required: true }), body: richText({ label: 'Text', max: 3000, marks: ['bold', 'italic', 'link'] }),
      picture: image({ label: 'Picture', aspect: '3:4', minWidth: 1200, alt: 'required' }),
    } },
    delivery: plainPage('Delivery page'), returns: plainPage('Returns page'), privacy: plainPage('Privacy page'), terms: plainPage('Terms page'),
    promises: { kind: 'section', label: 'Beside the button', fields: {
      delivery: text({ label: 'Delivery, in one line', max: 60 }), returns: text({ label: 'Returns, in one line', max: 60 }), note: text({ label: 'What to know about every piece', max: 140 }),
    } },
    footer: { kind: 'section', label: 'Footer', fields: { line: text({ label: 'Closing line', max: 80 }) } },
  },
  pages: {
    home: { path: '/', sections: ['header', 'wall', 'shelf', 'finishes', 'tea', 'surfaces', 'branch', 'footer'] },
    about: { path: '/about', sections: ['about'] },
    delivery: { path: '/delivery', sections: ['delivery', 'promises'] }, returns: { path: '/returns', sections: ['returns'] },
    privacy: { path: '/privacy', sections: ['privacy'] }, terms: { path: '/terms', sections: ['terms'] },
  },
  routes: { product: '/products/:slug', collection: '/collections/:slug' },
  productTypes: {
    piece: {
      label: 'Piece',
      attributes: {
        made: text({ label: 'Made of', max: 80 }), use: text({ label: 'Use', max: 80 }), care: text({ label: 'Care', max: 80 }),
        alone: alone('Alone, without background'), surface: surface('Its surface, close up'),
      },
      variantAttributes: { high: number({ label: 'Height', min: 1, max: 400, unit: 'cm' }), wide: number({ label: 'Width', min: 1, max: 400, unit: 'cm' }) },
      options: { Finish: { meta: { alone: alone('Alone, in this finish'), surface: surface('This finish, close up') } }, Shape: { meta: { alone: alone('Alone, in this shape'), surface: surface('The surface of this shape') } }, Glaze: {} },
      gallery: { by: null, aspect: '4:5', minWidth: 800 },
    },
  },
  theme: {
    accent: { kind: 'palette', colors: ['#f1f1ee', '#dcb862', '#9cc0ff', '#83d2b2', '#ff9c8c'], on: ['#0c0c0e'], text: ['#0c0c0e'], min: 4.5 },
    fonts: { kind: 'choice', options: ['Light', 'Strong'] },
    corners: { kind: 'choice', options: ['Straight', 'Soft'] },
  },
});
