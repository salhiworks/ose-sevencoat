// Collections and products.
import { useState } from 'react';
import { Link, canBuy, pictureProps, productJsonLd, useCart, useHead, useQueryString, useSection, useStore, useVariant, type Picture } from '@profitstudio/online-store-engine/react';
import type { Product, Variant } from '@profitstudio/online-store-engine';
import { Face, Price, Tile, firstOf, lookOf, pictureOf, round, shape, soldOut, text, usePassed, vars } from './parts.tsx';

export function Collection({ slug }: { slug: string }) {
  const { collection, collections, info, settled } = useStore(), found = collection(slug), [sort, setSort] = useState('');
  useHead({ title: found ? `${found.collection.title} | ${info.storeName}` : 'Not found', description: found?.collection.description ?? null, noindex: !found, image: found?.products[0]?.media[0]?.url ?? null });
  if (!found) return <Missing waiting={!settled} />;
  const price = (p: Product) => firstOf(p)?.price ?? 0, n = found.products.length, list = sort ? [...found.products].sort((a, b) => (sort === 'low' ? price(a) - price(b) : price(b) - price(a))) : found.products;
  return <section className="shop"><div className="shop-top"><h1>{found.collection.title}</h1>{found.collection.description ? <p>{found.collection.description}</p> : null}
      <nav aria-label="Collections">{collections.map((c) => <Link key={c.slug} href={`/collections/${c.slug}`} aria-current={c.slug === slug ? 'page' : undefined}>{c.title}</Link>)}</nav>
      {n > 2 ? <label className="sort"><span className="sr">Sort by</span><select value={sort} onChange={(e) => setSort(e.target.value)}><option value="">Our order</option><option value="low">Price, low to high</option><option value="high">Price, high to low</option></select></label> : null}</div>
    {n ? <ul className="grid three">{list.map((p, i) => <Tile key={p.id} p={p} prefer={slug} eager={i < 3} sizes="(max-width: 760px) 50vw, 34vw" />)}</ul>
      : <div className="empty"><p>This shelf is empty right now.</p><Link className="go" href="/">Back to the start</Link></div>}</section>;
}

export function ProductPage({ slug }: { slug: string }) {
  const { product, settled } = useStore(), p = product(slug), query = useQueryString();
  return p ? <Detail key={`${p.id}?${query}`} p={p} asked={query} /> : <Missing waiting={!settled} />;
}
const LEFT = { in_stock: 'In stock', low_stock: 'Only a few left', sold_out: 'Sold out' };
const measure = (v: Variant | undefined) => { const { high, wide } = v?.attributes ?? {}; return typeof high !== 'number' ? null : high === wide ? `${high} cm across` : `${high} cm high${typeof wide === 'number' ? `, ${wide} cm wide` : ''}`; };
const weigh = (g: number | undefined) => (!g ? null : g < 1000 ? `${g} g` : `${(g / 1000).toFixed(1)} kg`);
function Detail({ p, asked }: { p: Product; asked: URLSearchParams }) {
  const { info, products, money } = useStore(), cart = useCart(), promises = useSection<{ delivery?: string; returns?: string; note?: string }>('promises');
  const choice = useVariant(p, { preselect: true, initial: Object.fromEntries(p.options.flatMap((o) => { const v = asked.get(o.name.toLowerCase()); return v ? [[o.name, v]] : []; })) }), [button, passed] = usePassed<HTMLDivElement>();
  useHead({ title: p.seo.title ?? `${p.title} | ${info.storeName}`, description: p.seo.description ?? p.description, image: p.media[0]?.url ?? null, jsonLd: productJsonLd(p, { url: `/products/${p.slug}`, currency: info.currency!, brand: info.storeName }) });
  const open = info.acceptingOrders === 'open', v = choice.variant, gone = soldOut(p), buyable = open && Boolean(v && canBuy(v)), add = () => { if (v && canBuy(v)) cart.add(v.id); };
  const words = !open ? 'Orders are paused' : gone ? 'Sold out' : v && !canBuy(v) ? 'This one is sold out' : 'Add to bag';
  // The first picture shows the piece alone, exactly as it stands here, so the photographs start after it.
  const look = lookOf(p, Object.values(choice.selection).find((x) => lookOf(p, x).name === x)), [first, ...shots] = choice.media;
  const facts = [['Size', measure(v ?? p.variants[0])], ['Weight', weigh((v ?? p.variants[0])?.weightGrams)], ['Made of', text(p.attributes.made)], ['Use', text(p.attributes.use)], ['Care', text(p.attributes.care)]].filter((f): f is [string, string] => Boolean(f[1]));
  const mine = new Set(p.collections.filter((c) => c.slug !== 'all').map((c) => c.slug)), near = (x: Product) => x.collections.filter((c) => mine.has(c.slug)).length, related = products.filter((x) => x.id !== p.id && !soldOut(x)).sort((a, b) => near(b) - near(a)).slice(0, 4);
  return <>
    <article className="product">
      <div className={`stage${look.alone ? '' : ' full'}`}>{look.alone ? <><Face look={look} eager big sizes={['(max-width: 760px) 60vw, 36vw', '(max-width: 760px) 70vw, 44vw']} /><span className="sr">{first?.alt}</span></> : first ? <img key={first.url} {...pictureProps(first, { sizes: '(max-width: 760px) 100vw, 62vw', eager: true })} /> : null}</div>
      <div className="buy">
        <h1>{p.title}</h1>{p.subtitle ? <p className="subtitle">{p.subtitle}</p> : null}
        <p className="cost"><Price price={choice.price} compareAt={choice.compareAt} from={choice.varies} /></p>
        {p.description ? <p className="about-it">{p.description}</p> : null}
        {p.options.map((o) => <fieldset key={o.name} className="opts"><legend>{o.name}</legend><div>{o.values.map((value) => { const state = choice.state(o.name, value), own = lookOf(p, value), shot = own.name === value ? (o.name === 'Shape' ? pictureOf(p, [value]) : own.surface) : p.media.some((m) => m.option?.value === value) ? pictureOf(p, [value]) : null; return <label key={value} className={`${state}${shot ? ' seen' : ''}`}><input type="radio" name={o.name} value={value} checked={choice.selection[o.name] === value} disabled={state === 'missing'} onChange={() => choice.select(o.name, value)} />{shot ? <img {...pictureProps({ ...shot, alt: '' }, { sizes: '64px' })} /> : null}<span>{value}{state === 'sold_out' ? <span className="sr"> (sold out)</span> : null}</span></label>; })}</div></fieldset>)}
        <div ref={button}><button type="button" className="go" disabled={!buyable} onClick={add}>{words}</button></div>
        <ul className="promises"><li className={v?.availability.status ?? ''}>{gone ? 'Sold out' : v ? LEFT[v.availability.status] : 'In stock'}</li>{promises.delivery ? <li><Link href="/delivery">{promises.delivery}</Link></li> : null}{promises.returns ? <li><Link href="/returns">{promises.returns}</Link></li> : null}</ul>
        {facts.length ? <dl className="facts">{facts.map(([k, x]) => <div key={k}><dt>{k}</dt><dd>{x}</dd></div>)}</dl> : null}
        {promises.note ? <p className="fine">{promises.note}</p> : null}
      </div>
    </article>
    {shots.length ? <div className="shots">{rows(shots).map((r) => <div key={r[0]!.url} className={r.length === 1 ? 'one' : ''}>{r.map((s) => <img key={s.url} style={vars({ '--r': Math.round(shape(s) * 1000) / 1000 })} {...pictureProps(s, { sizes: `(max-width: 760px) 100vw, ${Math.round((shape(s) / r.reduce((n, x) => n + shape(x), 0)) * 100)}vw` })} />)}</div>)}</div> : null}
    {related.length ? <section className="shelf"><div className="hd"><h2>Stands well beside it</h2></div><ul className="grid four">{related.map((x) => <Tile key={x.id} p={x} />)}</ul></section> : null}
    <div className={`bar${passed && buyable ? ' on' : ''}`} inert={!passed || !buyable}><span><b>{p.title}</b><span>{v?.options.length ? `${v.options.join(', ')}, ` : ''}<span className="price">{choice.price === null ? '' : round(money(choice.price))}</span></span></span><button type="button" className="go" onClick={add}>Add</button></div>
  </>;
}
/** Photographs in rows of the same height: a wide one may stand alone, an upright one never does. */
function rows<T extends Picture>(list: T[]): T[][] {
  const out: T[][] = []; let row: T[] = [], wide = 0;
  for (const x of list) { row.push(x); wide += shape(x); if (row.length === 2 || wide > 2) { out.push(row); row = []; wide = 0; } }
  if (row.length) { const last = out.at(-1); if (last && last.length < 3 && last.reduce((n, x) => n + shape(x), 0) + wide < 3.2) last.push(...row); else out.push(row); }
  return out;
}
export function Missing({ waiting = false }: { waiting?: boolean }) {
  useHead({ title: 'Page not found', noindex: true });
  return <section className="plain"><h1>{waiting ? 'One moment' : 'An empty shelf'}</h1><div className="read">{waiting ? <p>Looking for it.</p> : <><p>This page has moved, or it never was.</p><p><Link className="go" href="/collections/all">See everything</Link></p></>}</div></section>;
}
