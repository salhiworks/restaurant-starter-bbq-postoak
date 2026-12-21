// The home page is the order page: the day's pit board (the meats by weight, live from the
// engine, sold out shown as sold out), then the menu with the order ticket beside it, then the
// pit and the yard. Every name, weight, price, option, allergen and "sold out" is the engine's.
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { Menu as MenuData, MenuCategory, MenuItem, OrderingStatus } from '@profitstudio/restaurant-engine';
import { useReadable } from '@profitstudio/restaurant-engine/react';
import { site } from '../content/site';
import { useContent } from '../lib/content';
import { phone, price } from '../lib/format';
import { itemImage, picture } from '../lib/images';
import { Link } from '../lib/router';
import { menu } from '../lib/store';
import { CartPanel } from './Cart';
import { ItemSheet } from './ItemSheet';
import { WithNumerals } from './Num';
import { StatusLine } from './StatusLine';
import { goTo, MenuLink, useUi } from './ui';

/** How wide the tray beside the board is drawn; index.html's preload repeats it. */
const HERO_SIZES = '(min-width: 1200px) 440px, (min-width: 820px) 38vw, 100vw';

/** True from 1200 px: the order ticket sits beside the menu instead of in a drawer. */
const WIDE = '(min-width: 1200px)';
const subscribeWide = (on: () => void) => { const q = matchMedia(WIDE); q.addEventListener('change', on); return () => q.removeEventListener('change', on); };
export const useWide = () => useSyncExternalStore(subscribeWide, () => matchMedia(WIDE).matches, () => false);

/** The engine's calendar day for the restaurant ("Tuesday, December 22"). */
const boardDay = (date: string) => new Intl.DateTimeFormat(site.locale, { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`));

export function Home() {
  const { menu: m, ordering, status, error } = useReadable(menu);
  const c = useContent();
  const ui = useUi();
  const wide = useWide();
  const [open, setOpen] = useState<MenuItem | null>(null);
  const ready = !!(m && ordering);

  // Arriving from another page's "Menu" link (/#menu): scroll once the menu is there.
  useEffect(() => {
    if (ready && location.hash === '#menu') requestAnimationFrame(() => goTo('menu', 'menu-h'));
  }, [ready]);

  return (
    <>
      <PitBoard onChoose={setOpen} />

      {c.on('notice.show') && c.text('notice.text') && (
        <aside className="notice" aria-label={c.text('notice.label') || 'News'}>
          <div className="wrap notice-row">
            {c.text('notice.label') && <span className="notice-tag">{c.text('notice.label')}</span>}
            <p><WithNumerals text={c.text('notice.text')} /></p>
          </div>
        </aside>
      )}

      <section id="menu" className="menu" aria-labelledby="menu-h">
        <div className="wrap menu-top">
          <h2 id="menu-h" className="h2" tabIndex={-1}>The menu</h2>
          <p className="menu-hint">Meat is sold by weight and sliced when you order. Plates and trays come with sides, pickles, onion and bread.</p>
        </div>
        {status === 'loading' && !m && <p role="status" className="wrap menu-state">Loading the menu…</p>}
        {!ready && status !== 'loading' && (
          <div role="alert" className="wrap menu-state">
            <p className="problem">The menu could not be loaded{error ? ` (${error.code})` : ''}.</p>
            <button type="button" className="btn" onClick={() => void menu.load()}>Try again</button>
          </div>
        )}
        {m && ordering && (
          <>
            <Tabs categories={m.categories} />
            <div className={`wrap menu-layout${wide ? ' has-col' : ''}`}>
              <div className="menu-main">
                {m.categories.map((cat) => <Category key={cat.id} cat={cat} menu={m} onChoose={setOpen} />)}
              </div>
              {wide && (
                <aside className="order-col" aria-labelledby="col-title">
                  <CartPanel variant="column" />
                </aside>
              )}
            </div>
          </>
        )}
      </section>

      <PitBand />
      <VisitStrip />
      {open && m && <ItemSheet item={open} menu={m} onClose={(name) => { setOpen(null); if (name) ui.notifyAdded(name); }} />}
    </>
  );
}

/**
 * The signature: the board behind the counter. One row per meat in the engine's board category,
 * its weights and prices in columns. A meat the engine marks sold out gets the strip; a weight
 * that is gone is struck through on its own. Nothing is counted or estimated here.
 */
function PitBoard({ onChoose }: { onChoose(i: MenuItem): void }) {
  const c = useContent();
  const { menu: m, ordering } = useReadable(menu);
  const photo = c.image('top.photo');
  const pic = picture(photo);
  const cat = m?.categories.find((x) => x.name === site.boardCategory) ?? m?.categories[0] ?? null;
  const items = cat?.items ?? [];
  const left = items.filter((i) => i.available).length;
  return (
    <section className="pit" aria-labelledby="hero-h">
      <div className="wrap pit-grid">
        <header className="pit-head">
          <p className="pit-date">
            <span className="pit-date-label">Today’s pit</span>
            {ordering && <span className="pit-date-day">{boardDay(ordering.date)}</span>}
          </p>
          <div className="status-slot">{ordering && <StatusLine status={ordering} />}</div>
          <h1 id="hero-h" className="display"><WithNumerals text={c.text('top.headline')} /></h1>
          {c.text('top.intro') && <p className="pit-intro">{c.text('top.intro')}</p>}
        </header>

        {photo && pic && (
          <figure className="pit-photo">
            <picture>
              {pic.avifSrcSet && <source type="image/avif" srcSet={pic.avifSrcSet} sizes={HERO_SIZES} />}
              <img src={pic.src} srcSet={pic.srcSet} sizes={HERO_SIZES} alt={photo.alt} width={photo.w} height={photo.h} fetchPriority="high" />
            </picture>
          </figure>
        )}

        <div className="board">
          {m && cat && (
            <>
              <h2 className="board-title">
                <span>{cat.name}</span>
                <span className="board-count num">{left} of {items.length} on the pit</span>
              </h2>
              <ul className="board-rows">
                {items.map((i) => <BoardRow key={i.id} item={i} menu={m} onChoose={() => onChoose(i)} />)}
              </ul>
            </>
          )}
          {!m && <p className="board-loading" role="status">Reading the board…</p>}
          {c.text('top.gone') && <p className="board-foot">{c.text('top.gone')}</p>}
          <div className="board-actions">
            <MenuLink className="btn btn-primary btn-lg">Order by the pound</MenuLink>
            <Link to="/the-pit" className="text-link text-link--light">How we smoke it</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function BoardRow({ item, menu: m, onChoose }: { item: MenuItem; menu: MenuData; onChoose(): void }) {
  const cuts = item.price !== null ? [{ id: 'each', name: 'Each', price: item.price, available: true }] : item.variants;
  return (
    <li className={item.available ? 'row' : 'row is-out'}>
      <button type="button" className="row-btn" disabled={!item.available} onClick={onChoose}>
        <span className="row-name">{item.name}</span>
        <span className="sr-only">{item.available ? ', choose a weight:' : ', sold out today'}</span>
        {item.available
          ? (
            <span className="row-cuts">
              {cuts.map((v) => (
                <span key={v.id} className={v.available ? 'cut' : 'cut is-gone'}>
                  <span className="cut-w">{v.name}</span>
                  <span className="cut-p">{price(v.price, m.currency)}</span>
                  {!v.available && <span className="sr-only"> sold out</span>}
                </span>
              ))}
            </span>
          )
          : <span className="row-out" aria-hidden="true">Sold out</span>}
      </button>
    </li>
  );
}

/** The sticky row of menu sections. It follows the reader down the page. */
function Tabs({ categories }: { categories: MenuCategory[] }) {
  const [active, setActive] = useState(categories[0]?.id ?? '');
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      const line = (document.querySelector('.tabs')?.getBoundingClientRect().bottom ?? 0) + 48;
      let current = categories[0]?.id ?? '';
      for (const cat of categories) {
        const el = document.getElementById(`cat-${cat.id}`);
        if (el && el.getBoundingClientRect().top <= line) current = cat.id;
      }
      setActive(current);
    };
    const on = () => { if (!frame) frame = requestAnimationFrame(read); };
    read();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(frame); };
  }, [categories]);
  // Keep the current section's name in view on a phone, where the row scrolls sideways.
  useEffect(() => {
    const r = row.current;
    const link = r?.querySelector<HTMLElement>(`[data-cat="${active}"]`);
    if (!r || !link) return;
    const left = link.offsetLeft - r.offsetLeft;
    if (left < r.scrollLeft || left + link.offsetWidth > r.scrollLeft + r.clientWidth) r.scrollTo({ left: Math.max(0, left - 24), behavior: 'smooth' });
  }, [active]);
  return (
    <nav className="tabs" aria-label="Menu sections">
      <div className="wrap tabs-row" ref={row}>
        {categories.map((cat) => (
          <a key={cat.id} href={`#cat-${cat.id}`} data-cat={cat.id} aria-current={active === cat.id ? 'true' : undefined}
            onClick={(e) => { e.preventDefault(); goTo(`cat-${cat.id}`, `h-${cat.id}`); }}>
            {cat.name}
          </a>
        ))}
      </div>
    </nav>
  );
}

const DAYS = ['', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
function servedWhen(c: MenuCategory): string | null {
  if (!c.windows.length) return null;
  const days = [...new Set(c.windows.map((w) => w.weekday))];
  return `Served ${days.length === 7 ? 'daily' : days.map((d) => DAYS[d]).join(', ')}`;
}

function Category({ cat, menu: m, onChoose }: { cat: MenuCategory; menu: MenuData; onChoose(i: MenuItem): void }) {
  const withPhoto = cat.items.filter((i) => itemImage(i));
  const without = cat.items.filter((i) => !itemImage(i));
  return (
    <section id={`cat-${cat.id}`} className="cat" aria-labelledby={`h-${cat.id}`}>
      <header className="cat-head">
        <h3 id={`h-${cat.id}`} className="cat-name" tabIndex={-1}>{cat.name}</h3>
        {cat.description && <p className="cat-desc"><WithNumerals text={cat.description} /></p>}
        {servedWhen(cat) && <p className="cat-when">{servedWhen(cat)}</p>}
      </header>
      {withPhoto.length > 0 && <ul className="tiles">{withPhoto.map((i) => <Tile key={i.id} item={i} menu={m} onChoose={() => onChoose(i)} />)}</ul>}
      {without.length > 0 && <ul className="item-rows">{without.map((i) => <Row key={i.id} item={i} menu={m} onChoose={() => onChoose(i)} />)}</ul>}
    </section>
  );
}

/** Weights and sizes as a typed price list: "½ lb $17.50 · 1 lb $34". */
function Prices({ item, menu: m }: { item: MenuItem; menu: MenuData }) {
  if (item.price !== null) return <p className="prices"><span className="pr"><span className="pr-price">{price(item.price, m.currency)}</span></span></p>;
  return (
    <p className="prices">
      {item.variants.map((v) => (
        <span key={v.id} className={v.available ? 'pr' : 'pr is-gone'}>
          <span className="pr-size">{v.name}</span>
          <span className="pr-price">{price(v.price, m.currency)}</span>
          {!v.available && <span className="pr-note">sold out</span>}
        </span>
      ))}
    </p>
  );
}

function Marks({ item }: { item: MenuItem }) {
  const tags = item.dietaryTags.slice(0, 3);
  if (!tags.length) return null;
  return <p className="marks">{tags.map((t) => <span key={t.code} className="mark">{t.label}</span>)}</p>;
}

function Pick({ item, onChoose }: { item: MenuItem; onChoose(): void }) {
  const hint = item.variants.length > 1 ? 'choose a weight or size and add to your order' : 'add to your order';
  return (
    <button type="button" className="pick" disabled={!item.available} onClick={onChoose}>
      {item.name}<span className="sr-only">{item.available ? `, ${hint}` : ', sold out today'}</span>
    </button>
  );
}

function Photo({ item, sizes, className }: { item: MenuItem; sizes: string; className: string }) {
  const path = itemImage(item);
  const pic = path ? picture({ path }) : null;
  return (
    <div className={className}>
      {pic && (
        <picture>
          {pic.avifSrcSet && <source type="image/avif" srcSet={pic.avifSrcSet} sizes={sizes} />}
          <img src={pic.src} srcSet={pic.srcSet} sizes={sizes} alt="" loading="lazy" decoding="async" width={960} height={960} />
        </picture>
      )}
      {!item.available && <span className="tile-out" aria-hidden="true">Sold out</span>}
    </div>
  );
}

function Add({ item }: { item: MenuItem }) {
  return item.available ? <span className="add" aria-hidden="true">Add<span className="add-plus" /></span> : <span className="sold">Sold out today</span>;
}

function Tile({ item, menu: m, onChoose }: { item: MenuItem; menu: MenuData; onChoose(): void }) {
  return (
    <li className={item.available ? 'tile' : 'tile is-out'}>
      <Photo item={item} className="tile-photo" sizes="(min-width: 1200px) 250px, (min-width: 720px) 30vw, 46vw" />
      <div className="tile-body">
        <h4 className="tile-name"><Pick item={item} onChoose={onChoose} /></h4>
        <Marks item={item} />
        {item.description && <p className="tile-desc">{item.description}</p>}
        <Prices item={item} menu={m} />
      </div>
      <Add item={item} />
    </li>
  );
}

function Row({ item, menu: m, onChoose }: { item: MenuItem; menu: MenuData; onChoose(): void }) {
  return (
    <li className={item.available ? 'item-row' : 'item-row is-out'}>
      <div>
        <h4 className="item-row-name"><Pick item={item} onChoose={onChoose} /></h4>
        <Marks item={item} />
        {item.description && <p className="item-row-desc">{item.description}</p>}
      </div>
      <div className="item-row-side">
        <Prices item={item} menu={m} />
        <Add item={item} />
      </div>
    </li>
  );
}

function PitBand() {
  const c = useContent();
  const smoker = c.image('pit.smoker');
  const pic = picture(smoker);
  return (
    <section className="band" aria-labelledby="band-h">
      {smoker && pic && (
        <figure className="band-photo">
          <picture>
            {pic.avifSrcSet && <source type="image/avif" srcSet={pic.avifSrcSet} sizes="(min-width: 900px) 58vw, 100vw" />}
            <img src={pic.src} srcSet={pic.srcSet} sizes="(min-width: 900px) 58vw, 100vw" alt={smoker.alt} width={smoker.w} height={smoker.h} loading="lazy" decoding="async" />
          </picture>
        </figure>
      )}
      <div className="band-text">
        <p className="eyebrow">The pit</p>
        <h2 id="band-h" className="h2"><WithNumerals text={c.text('pit.title')} /></h2>
        {c.text('pit.intro') && <p><WithNumerals text={c.text('pit.intro')} /></p>}
        <Link to="/the-pit" className="text-link text-link--light">The whole cook, step by step</Link>
      </div>
    </section>
  );
}

function VisitStrip() {
  const c = useContent();
  const { ordering: s } = useReadable(menu);
  const yard = c.image('visit.image');
  const pic = picture(yard);
  const a = s?.business.address;
  return (
    <section className="wrap visit-strip" aria-labelledby="vs-h">
      <div className="visit-strip-grid">
        <div className="vs-text">
          <p className="eyebrow">Visit</p>
          <h2 id="vs-h" className="h2">{c.text('visit.title')}</h2>
          {a && <address className="big-address"><WithNumerals text={a.line1 ?? ''} />{a.line2 ? <>, {a.line2}</> : null}<br />{[a.locality, a.region].filter(Boolean).join(', ')} <span className="num">{a.postcode}</span></address>}
          {s?.business.phone && <a className="num big-phone" href={`tel:${s.business.phone}`}>{phone(s.business.phone)}</a>}
          {s && <OpenToday s={s} />}
          <Link to="/visit" className="text-link">Hours, pickup and delivery areas</Link>
        </div>
        {yard && pic && (
          <figure className="vs-photo">
            <picture>
              {pic.avifSrcSet && <source type="image/avif" srcSet={pic.avifSrcSet} sizes="(min-width: 900px) 56vw, 100vw" />}
              <img src={pic.src} srcSet={pic.srcSet} sizes="(min-width: 900px) 56vw, 100vw" alt={yard.alt} width={yard.w} height={yard.h} loading="lazy" decoding="async" />
            </picture>
          </figure>
        )}
      </div>
    </section>
  );
}

function OpenToday({ s }: { s: OrderingStatus }) {
  return <StatusLine status={s} compact />;
}
