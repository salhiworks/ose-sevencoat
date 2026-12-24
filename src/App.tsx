import './store.css';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { matchPath, useCart, usePath, useStore, useTheme } from '@profitstudio/online-store-engine/react';
import { About, Home } from './home.tsx';
import { CartPage, CheckoutPage, OrderPage } from './order.tsx';
import { Bag, Footer, Header, Plain } from './parts.tsx';
import { Collection, Missing, ProductPage } from './shop.tsx';

const PLAIN = ['/delivery', '/returns', '/privacy', '/terms'], PALE = [...PLAIN, '/cart', '/checkout', '/order'];

export default function App() {
  const path = usePath(), cart = useCart(), theme = useTheme(), { info } = useStore(), [bag, setBag] = useState(false), added = useRef(cart.added);
  useEffect(() => { if (cart.added !== added.current) { added.current = cart.added; setBag(true); } }, [cart.added]);
  useEffect(() => { setBag(false); }, [path]);
  const product = matchPath('/products/:slug', path), collection = matchPath('/collections/:slug', path), closed = info.acceptingOrders !== 'open';
  return <div className={['store', PALE.includes(path) && 'pale', (path === '/' || product) && 'over', theme.fonts === 'Strong' && 'strong', theme.corners === 'Soft' && 'soft'].filter(Boolean).join(' ')} style={{ '--light': theme.accent } as CSSProperties}>
    {closed ? <p className="notice" role="status">{info.pauseMessage || 'We are not taking orders right now. Your bag keeps what you put in it.'}</p> : null}
    <Header onBag={() => setBag(true)} />
    <main id="main" tabIndex={-1}>
      {path === '/' ? <Home /> : product ? <ProductPage slug={product.slug!} /> : collection ? <Collection key={collection.slug} slug={collection.slug!} /> : path === '/about' ? <About />
        : PLAIN.includes(path) ? <Plain key={path} id={path.slice(1)} /> : path === '/cart' ? <CartPage /> : path === '/checkout' ? <CheckoutPage /> : path === '/order' ? <OrderPage /> : <Missing />}
    </main>
    <Footer /><Bag open={bag} onClose={() => setBag(false)} />
  </div>;
}
