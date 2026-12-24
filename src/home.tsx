import { Link, pictureProps, sectionProps, useHead, useSection, useStore, type Picture } from '@profitstudio/online-store-engine/react';
import type { Product } from '@profitstudio/online-store-engine';
import { Face, Price, RichText, Tile, lookOf, looks, pageOf, type LinkValue, type Look, type Rich } from './parts.tsx';

export function Home() {
  const { info, product } = useStore(), s = useSection<{ title: string; pieces: { product: string }[] }>('wall');
  useHead({ title: `${info.storeName}: ${s.title.charAt(0).toLowerCase()}${s.title.slice(1)}`, description: `${s.title}. Vases, bowls, plates and small things for tea.`, image: product(s.pieces[0]?.product ?? '')?.media[0]?.url ?? null });
  return <><Wall /><Shelf /><Finishes /><Tea /><Surfaces /><Branch /></>;
}
/** The first screen: pieces standing side by side, each in front of its own surface. */
function Wall() {
  const { product } = useStore(), s = useSection<{ title: string; action?: LinkValue; pieces: { product: string; finish?: string }[] }>('wall');
  const list = s.pieces.flatMap((x) => { const p = product(x.product), look = p && lookOf(p, x.finish); return p && look?.alone && look.surface ? [{ p, look }] : []; });
  return <section className={`wall n${list.length}`} {...sectionProps('wall')}>
    <div className="say"><h1>{s.title}</h1>{s.action ? <Link className="go" href={s.action.href}>{s.action.label ?? 'See everything'}</Link> : null}</div>
    {list.map(({ p, look }, i) => <Link key={`${p.id}${look.name}`} href={pageOf(p, look)} className={`panel${i ? '' : ' first'}`}>
      <span className="face"><Face look={look} eager big={!i} sizes={i ? ['(max-width: 760px) 22vw, 12vw', '(max-width: 760px) 50vw, 42vw'] : ['(max-width: 760px) 32vw, 20vw', '(max-width: 760px) 100vw, 51vw']} /></span>
      <span className="under"><b>{p.title}</b><Price price={look.variant?.price ?? null} /></span></Link>)}
  </section>;
}
function Shelf() {
  const { product } = useStore(), s = useSection<{ title: string; action?: LinkValue; products: string[] }>('shelf'), list = s.products.flatMap((x) => product(x) ?? []);
  if (!list.length) return null;
  return <section className="shelf" {...sectionProps('shelf')}><div className="hd"><h2>{s.title}</h2>{s.action ? <Link href={s.action.href}>{s.action.label ?? 'See everything'}</Link> : null}</div>
    <ul className="grid four">{list.map((p) => <Tile key={p.id} p={p} />)}</ul></section>;
}
function Finishes() {
  const { product } = useStore(), s = useSection<{ title: string; body?: string; product: string }>('finishes'), p = product(s.product), list = p ? looks(p).filter((l) => l.alone && l.name) : [];
  if (!p || list.length < 2) return null;
  return <section className="finishes" {...sectionProps('finishes')}><div className="hd"><h2>{s.title}</h2>{s.body ? <p>{s.body}</p> : null}</div>
    <ul>{list.map((l) => <li key={l.name}><Link href={pageOf(p, l)}><span className="face"><Face look={l} sizes={['(max-width: 760px) 20vw, 14vw', '20vw']} /></span><span className="under"><b><span className="sr">{p.title}, </span>{l.name}</b><Price price={l.variant?.price ?? null} /></span></Link></li>)}</ul></section>;
}
function Tea() {
  const s = useSection<{ title: string; body?: string; action?: LinkValue; wide?: Picture; tall?: Picture }>('tea');
  if (!s.wide) return null;
  return <section className={`tea${s.tall ? '' : ' one'}`} {...sectionProps('tea')}>
    <div className="wide"><img {...pictureProps(s.wide, { sizes: '(max-width: 760px) 150vw, 64vw' })} /><div><h2>{s.title}</h2>{s.body ? <p>{s.body}</p> : null}{s.action ? <Link className="go" href={s.action.href}>{s.action.label ?? 'Shop'}</Link> : null}</div></div>
    {s.tall ? <img {...pictureProps(s.tall, { sizes: '(max-width: 760px) 100vw, 38vw' })} /> : null}</section>;
}
function Surfaces() {
  const { collection } = useStore(), s = useSection<{ title: string; body?: string; collection: string }>('surfaces'), list = collection(s.collection)?.products.map((p) => looks(p).filter((l) => l.surface).map((l) => ({ p, l }))) ?? [];
  // First one finish of every piece, then the second ones.
  const seen = new Set<string>(), all: { p: Product; l: Look }[] = [];
  for (let i = 0; i < Math.max(0, ...list.map((x) => x.length)); i++) for (const x of list) { const it = x[i]; if (it && !seen.has(it.l.surface!.url)) { seen.add(it.l.surface!.url); all.push(it); } }
  if (all.length < 3) return null;
  return <section className="surfaces" {...sectionProps('surfaces')}><div><h2>{s.title}</h2>{s.body ? <p>{s.body}</p> : null}</div>
    {all.slice(0, 10).map(({ p, l }) => <Link key={l.surface!.url} href={pageOf(p, l)}><img {...pictureProps({ ...l.surface!, alt: '' }, { sizes: '(max-width: 760px) 34vw, 17vw' })} /><span>{p.title}{l.name ? <span className="sr">, {l.name}</span> : null}</span></Link>)}</section>;
}
function Branch() {
  const { product } = useStore(), s = useSection<{ title: string; rooms: { product: string; finish?: string; picture: Picture }[] }>('branch'), rooms = s.rooms.flatMap((r) => { const p = product(r.product); return p ? [{ ...r, p, look: lookOf(p, r.finish) }] : []; });
  if (!rooms.length) return null;
  return <section className="branch" {...sectionProps('branch')}><div className="hd"><h2>{s.title}</h2></div>
    <ul className={`n${rooms.length}`}>{rooms.map((r) => <li key={r.picture.url}><Link href={pageOf(r.p, r.look)}><img {...pictureProps(r.picture, { sizes: '(max-width: 760px) 80vw, 34vw' })} /><span className="under"><b>{r.p.title}</b><Price price={r.look.variant?.price ?? null} /></span></Link></li>)}</ul></section>;
}
export function About() {
  const { info } = useStore(), s = useSection<{ title: string; body: Rich; picture?: Picture }>('about');
  useHead({ title: `${s.title} | ${info.storeName}`, description: s.body?.[0]?.map((x) => x.text).join('') ?? s.title });
  return <article className="about" {...sectionProps('about')}>{s.picture ? <img {...pictureProps(s.picture, { sizes: '(max-width: 760px) 100vw, 50vw', eager: true })} /> : null}<div><h1>{s.title}</h1><div className="read"><RichText value={s.body ?? []} /></div><Link className="go" href="/collections/all">See everything</Link></div></article>;
}
