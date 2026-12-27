import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Link, canBuy, navigate, optionMeta, pictureProps, sectionProps, useCart, useHead, usePath, useSection, useStore, type Picture } from '@profitstudio/online-store-engine/react';
import type { Product, Variant } from '@profitstudio/online-store-engine';

export type Rich = { text: string; bold?: boolean; italic?: boolean; href?: string }[][];
export const RichText = ({ value }: { value: Rich }) => <>{value.map((spans, i) => <p key={i}>{spans.map((s, k) => {
  let node: ReactNode = s.text; if (s.bold) node = <strong>{node}</strong>; if (s.italic) node = <em>{node}</em>;
  return s.href ? <Link key={k} href={s.href}>{node}</Link> : <span key={k}>{node}</span>;
})}</p>)}</>;
export interface LinkValue { href: string; label?: string }
export const vars = (o: Record<string, string | number>) => o as CSSProperties;
export const text = (v: unknown): string | null => (typeof v === 'string' && v.trim() ? v : null);
const picture = (v: unknown): Picture | null => (typeof v === 'object' && v !== null && typeof (v as Picture).url === 'string' ? (v as Picture) : null);
const cm = (v: unknown): number => (typeof v === 'number' ? v : 0);

export const soldOut = (p: Product) => !p.variants.some(canBuy);
export const firstOf = (p: Product): Variant | undefined => p.variants.find(canBuy) ?? p.variants[0];

/** One way a piece can look: its finish, the piece alone, and its surface close up. */
export interface Look { name: string | null; option: string | null; alone: Picture | null; surface: Picture | null; variant: Variant | undefined }
export function looks(p: Product): Look[] {
  const o = p.options.find((x) => x.values.some((v) => picture(optionMeta<{ alone: Picture }>(p, x.name, v).alone))), k = o ? p.options.indexOf(o) : -1;
  if (!o) return [{ name: null, option: null, alone: picture(p.attributes.alone), surface: picture(p.attributes.surface), variant: firstOf(p) }];
  return o.values.map((name) => { const m = optionMeta<{ alone: Picture; surface: Picture }>(p, o.name, name), mine = p.variants.filter((v) => v.options[k] === name); return { name, option: o.name, alone: picture(m.alone), surface: picture(m.surface), variant: mine.find(canBuy) ?? mine[0] }; });
}
export const lookOf = (p: Product, name?: string | null): Look => { const all = looks(p); return all.find((l) => l.name === name) ?? all[0]!; };
export const pageOf = (p: Product, l?: Look) => `/products/${p.slug}${l?.name && l.option ? `?${new URLSearchParams({ [l.option.toLowerCase()]: l.name })}` : ''}`;
/** The small picture of what was chosen: of that finish when it has its own. */
export const pictureOf = (p: Product, options: readonly string[]) => p.media.find((m) => m.option && options.includes(m.option.value)) ?? p.media[0];
/** Width divided by height of a picture. */
export const shape = (x: Picture) => (x.width && x.height ? x.width / x.height : 0.75);
/** How large a piece is drawn, as shares of the space it stands in: a tall vase looks tall and a small box looks small. */
export function sizeOf(l: Look): CSSProperties {
  const r = shape(l.alone!), high = cm(l.variant?.attributes.high) || 30, wide = Math.max(cm(l.variant?.attributes.wide) || 20, high * r);
  return vars({ '--r': Math.round(r * 1000) / 1000, '--tall': Math.round(Math.min(76, Math.max(44, 50 + (high - 24) * 1.4))), '--broad': Math.round(Math.min(78, Math.max(38, 30 + wide * 1.25))) });
}

/** £24 rather than £24.00 where there are no pence. The bag and the checkout keep them. */
export const round = (amount: string) => amount.replace(/[.,]0{2,3}(?=\D*$)/, '');
export function Price({ price, compareAt, from }: { price: number | null; compareAt?: number | null; from?: boolean }) {
  const { money } = useStore();
  return <span className="price">{from ? 'from ' : ''}{price === null ? '' : round(money(price))}{compareAt && price !== null && compareAt > price ? <> <s><span className="sr">instead of </span>{round(money(compareAt))}</s></> : null}</span>;
}
/** Tells whether the shopper has scrolled past an element. */
export function usePassed<T extends HTMLElement>() {
  const ref = useRef<T>(null), [passed, setPassed] = useState(false);
  useEffect(() => { const el = ref.current; if (!el) return; const o = new IntersectionObserver(([e]) => setPassed(!e!.isIntersecting && e!.boundingClientRect.top < 0)); o.observe(el); return () => o.disconnect(); }, []);
  return [ref, passed] as const;
}

/** A piece in front of its own surface. With `rises` the surface comes up behind it once a pointer or the keyboard gets there. */
export function Face({ look, eager, rises, sizes, big }: { look: Look; eager?: boolean; rises?: boolean; sizes: [alone: string, surface: string]; big?: boolean }) {
  if (!look.alone) return null;
  return <>
    {look.surface ? <Surface key={look.surface.url} picture={look.surface} sizes={sizes[1]} eager={Boolean(eager)} rises={Boolean(rises)} /> : null}
    <img key={look.alone.url} className={`thing${big ? ' large' : ''}`} style={sizeOf(look)} {...pictureProps({ ...look.alone, alt: '' }, { sizes: sizes[0], eager: Boolean(eager) })} />
  </>;
}
function Surface({ picture: x, sizes, eager, rises }: { picture: Picture; sizes: string; eager: boolean; rises: boolean }) {
  const [ready, setReady] = useState(!rises), ref = useRef<HTMLImageElement>(null);
  useEffect(() => { if (ref.current?.complete) setReady(true); }, []);
  return <img ref={ref} className={`surface${rises ? ' rises' : ''}${ready ? ' ready' : ''}`} onLoad={() => setReady(true)} {...pictureProps({ ...x, alt: '' }, { sizes, eager: eager || rises })} />;
}
/** One piece in a grid. The dots under it show its other finishes. */
export function Tile({ p, eager, prefer, sizes = '(max-width: 760px) 50vw, 25vw' }: { p: Product; eager?: boolean; prefer?: string | null; sizes?: string }) {
  const all = looks(p), [name, setName] = useState(() => all.find((l) => l.name && l.name.toLowerCase() === prefer)?.name ?? null), [near, setNear] = useState(false), look = lookOf(p, name), shot = p.media[0], gone = soldOut(p);
  const low = Math.min(...p.variants.map((v) => v.price)), differ = p.variants.some((v) => v.price !== low), v = name ? look.variant : firstOf(p), dots = all.length > 1 && look.option !== 'Shape' ? all.filter((l) => l.surface) : [];
  return <li className={`tile${look.alone ? '' : ' photo'}`} onPointerEnter={(e) => { if (e.pointerType === 'mouse') setNear(true); }} onFocus={() => setNear(true)}>
    <Link href={pageOf(p, name ? look : undefined)}>
      <span className="face">{look.alone ? <Face look={near ? look : { ...look, surface: null }} rises eager={Boolean(eager)} sizes={['(max-width: 760px) 34vw, 20vw', sizes]} /> : shot ? <img className="shot" {...pictureProps({ ...shot, alt: '' }, { sizes, eager: Boolean(eager) })} /> : null}</span>
      <span className="cap"><b>{p.title}</b>{gone ? <span className="gone">Sold out</span> : <Price price={name ? v?.price ?? low : low} from={!name && differ} compareAt={differ ? null : v?.compareAt ?? null} />}{p.subtitle ? <span className={`sub${dots.length ? ' less' : ''}`}>{p.subtitle}</span> : null}</span>
    </Link>
    {dots.length ? <ul className="dots" aria-label={`${p.title}, finishes`}>{dots.slice(0, 5).map((l) => <li key={l.name}><Link href={pageOf(p, l)} aria-label={`${p.title}, ${l.name}`} aria-current={undefined} className={l.name === look.name ? 'on' : ''} onPointerEnter={() => setName(l.name)} onFocus={() => setName(l.name)}><img {...pictureProps({ ...l.surface!, alt: '' }, { sizes: '30px' })} /></Link></li>)}</ul> : null}
  </li>;
}

export function Header({ onBag }: { onBag: () => void }) {
  const { info, mode } = useStore(), cart = useCart(), path = usePath(), { links } = useSection<{ links: { href: string; label: string }[] }>('header'), n = cart.ready ? cart.count : 0, [start, passed] = usePassed<HTMLElement>();
  const menu = useRef<HTMLDialogElement>(null), close = () => menu.current?.close();
  useEffect(() => { menu.current?.close(); }, [path]);
  const items = links.map((l) => <Link key={l.href} href={l.href} aria-current={path === l.href ? 'page' : undefined} onClick={close}>{l.label}</Link>);
  return <>
    <a className="skip" href="#main">Skip to the page</a><i ref={start} className="start" />
    <header className={`top${passed ? ' solid' : ''}`} {...sectionProps('header')}>
      <button type="button" className="burger" aria-haspopup="dialog" onClick={() => menu.current?.showModal()}>Menu</button>
      <Link href="/" className={`wm${info.storeName.length > 14 ? ' long' : info.storeName.length > 11 ? ' mid' : ''}`} aria-label={`${info.storeName}, home`}>{info.storeName}</Link>
      <nav aria-label="Main">{items}</nav>
      <div className="top-end">{mode === 'demo' ? <a className="owner" href="/admin/">Demo: owner’s side</a> : null}<Link className="top-about" href="/about">About</Link>
        <a className="bag" href="/cart" onClick={(e) => { if (path !== '/cart' && path !== '/checkout' && !e.metaKey && !e.ctrlKey) { e.preventDefault(); onBag(); } }}>Bag <b key={n}>{n}<i className="sr"> {n === 1 ? 'item' : 'items'}</i></b></a></div>
    </header>
    <dialog ref={menu} className="menu" aria-label="Menu" onClick={(e) => { if (e.target === menu.current) close(); }}><div>
      <button type="button" className="close" onClick={close}>Close</button>
      <nav aria-label="Menu">{items}</nav>
      <p><Link href="/about" onClick={close}>About</Link><Link href="/delivery" onClick={close}>Delivery</Link><Link href="/returns" onClick={close}>Returns</Link>{mode === 'demo' ? <a href="/admin/">Demo: owner’s side</a> : null}</p>
    </div></dialog>
  </>;
}

export function Footer() {
  const { info, mode, collections } = useStore(), { line } = useSection<{ line?: string }>('footer');
  return <footer className="foot" {...sectionProps('footer')}>
    <p className="foot-line">{line ?? info.storeName}</p>
    <div className="foot-in">
      <nav aria-label="Shop"><b>Shop</b>{collections.slice(0, 6).map((c) => <Link key={c.slug} href={`/collections/${c.slug}`}>{c.title}</Link>)}</nav>
      <nav aria-label="Help"><b>Help</b><Link href="/delivery">Delivery</Link><Link href="/returns">Returns</Link><Link href="/about">About</Link></nav>
      <address><b>Write or visit</b>{info.contactEmail ? <a href={`mailto:${info.contactEmail}`}>{info.contactEmail}</a> : null}{info.contactPhone ? <a href={`tel:${info.contactPhone}`}>{info.contactPhone}</a> : null}{info.pickup?.address ? <span>{[info.pickup.name, info.pickup.address].filter(Boolean).join(', ')}</span> : null}</address>
    </div>
    <p className="legal"><span>{info.storeName}</span><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link>{mode === 'demo' ? <span>This is a demo shop. The brand is made up and nothing is for sale.</span> : null}</p>
  </footer>;
}
export function Plain({ id }: { id: string }) {
  const { info } = useStore(), s = useSection<{ title: string; body: Rich }>(id);
  useHead({ title: `${s.title} | ${info.storeName}`, description: s.body?.[1]?.map((x) => x.text).join('') ?? s.title });
  return <article className="plain" {...sectionProps(id)}><h1>{s.title}</h1><div className="read"><RichText value={s.body ?? []} /></div></article>;
}

export function Lines({ onLeave }: { onLeave?: () => void }) {
  const cart = useCart(), { money } = useStore();
  return <ul className="lines">{cart.lines.map((l) => { const shot = pictureOf(l.product, l.variant.options), name = l.product.title; return <li key={l.variantId}>
    {shot ? <Link className="thumb" href={`/products/${l.product.slug}`} onClick={onLeave} tabIndex={-1} aria-hidden="true"><img {...pictureProps({ ...shot, alt: '' }, { sizes: '120px' })} loading="eager" /></Link> : <span />}
    <div><p className="name"><Link href={`/products/${l.product.slug}`} onClick={onLeave}>{name}</Link><span className="price">{money(l.amount)}</span></p>{l.variant.options.length ? <p className="opt">{l.variant.options.join(', ')}</p> : null}
      <p className="do"><span className="count"><button type="button" aria-label={`One less ${name}`} onClick={() => cart.setQuantity(l.variantId, l.quantity - 1)}>−</button><output aria-label="Quantity">{l.quantity}</output><button type="button" aria-label={`One more ${name}`} disabled={l.quantity >= l.max} onClick={() => cart.setQuantity(l.variantId, l.quantity + 1)}>+</button></span><button type="button" className="quiet" onClick={() => cart.remove(l.variantId)}>Remove<span className="sr"> {name}</span></button></p>
      {l.problem ? <p className="wrong">{l.problem === 'sold_out' ? 'Sold out since you added it. Remove it to go on.' : `Only ${l.max} left. Lower the number to go on.`}</p> : null}</div></li>; })}</ul>;
}
/** The lowest subtotal from which some delivery is free everywhere the shop sends to. */
function useFreeFrom(): number | null {
  const { info } = useStore(), zones = info.shipping.map((z) => Math.min(...z.rates.map((r) => (r.amount === 0 ? 0 : r.freeOver ?? Infinity))));
  return zones.length && zones.every(Number.isFinite) ? Math.max(...zones) : null;
}
export function Sum({ children }: { children: ReactNode }) {
  const cart = useCart(), { money, info } = useStore(), free = useFreeFrom(), left = free === null ? 0 : free - cart.subtotal;
  return <div className="sum">
    <p className="tot"><span>Subtotal</span><span className="price">{money(cart.subtotal)}</span></p>
    <p className="fine">{info.tax.enabled && info.tax.pricesIncludeTax ? `${info.tax.label} is included. ` : ''}{free === 0 ? 'Delivery is free.' : free !== null && left <= 0 ? 'Delivery is free for this order.' : free !== null ? <>Delivery is free from <span className="price">{round(money(free))}</span>.</> : 'Delivery is added at the checkout.'}</p>{children}</div>;
}
export function Bag({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null), cart = useCart(), { info } = useStore(), blocked = cart.lines.some((l) => l.problem) || info.acceptingOrders !== 'open';
  useEffect(() => { const d = ref.current; if (!d) return; if (open && !d.open) d.showModal(); if (!open && d.open) d.close(); }, [open]);
  return <dialog ref={ref} className="drawer" aria-labelledby="bag-title" onClose={onClose} onClick={(e) => { if (e.target === ref.current) onClose(); }}><div>
    <div className="drawer-top"><h2 id="bag-title">{cart.count ? 'Your bag' : 'Your bag is empty'}</h2><button type="button" className="close" onClick={onClose}>Close</button></div>
    {cart.count ? <><div className="drawer-mid"><Lines onLeave={onClose} /></div><Sum><button type="button" className="go" disabled={blocked} onClick={() => { onClose(); navigate('/checkout'); }}>Go to checkout</button></Sum></>
      : <div className="empty"><p>Start with something small, or with the moon.</p><Link className="go" href="/collections/all" onClick={onClose}>See everything</Link></div>}
  </div></dialog>;
}
