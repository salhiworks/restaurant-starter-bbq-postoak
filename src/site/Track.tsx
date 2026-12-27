// After the order: the confirmation and the tracking page. The order is the same butcher-paper
// ticket as at the counter; each step is typed onto it, with its time, as the kitchen moves the
// order along. The engine decides every status and every time.
import { useEffect, useState } from 'react';
import { readTrackingToken, trackingPath, type OrderStatus, type TrackedOrder } from '@profitstudio/restaurant-engine';
import { useReadable, useTracking } from '@profitstudio/restaurant-engine/react';
import { client, demo, isSimulated } from '../lib/engine';
import { money, phone, timeIn } from '../lib/format';
import { Link, onNavigate } from '../lib/router';
import { menu, myOrders } from '../lib/store';
import { WithNumerals } from './Num';

const STATUS: Record<OrderStatus, string> = {
  received: 'Waiting for the restaurant to accept', accepted: 'Accepted', preparing: 'Being prepared', ready: 'Ready',
  out_for_delivery: 'Out for delivery', completed: 'Completed', rejected: 'Not accepted', cancelled: 'Cancelled', expired: 'Not accepted in time', no_show: 'Not picked up',
};
/** What each step means at a smokehouse counter, typed on the ticket. */
const STEP: Record<OrderStatus, string> = {
  received: 'Ticket in', accepted: 'Accepted', preparing: 'On the block', ready: 'Wrapped, on the rack',
  out_for_delivery: 'On its way', completed: 'Picked up', rejected: 'Not accepted', cancelled: 'Cancelled', expired: 'Not accepted', no_show: 'Not picked up',
};
const REASON: Record<string, string> = {
  sold_out: 'Something you ordered sold out.', closing: 'The kitchen is closing.', too_busy: 'The kitchen is too busy right now.',
  outside_area: 'The address is outside the delivery area.', customer_request: 'Cancelled at your request.', test: 'This was a test order.', other: '',
};
const FINAL_BAD: OrderStatus[] = ['rejected', 'cancelled', 'expired', 'no_show'];
const deviceTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
/** Times read as the restaurant's clock, as they did at checkout; the device's until the restaurant is known. */
function useRestaurantTz() {
  const { ordering, menu: m } = useReadable(menu);
  return ordering?.timeZone ?? m?.timeZone ?? deviceTz;
}
const STEPS: Record<'pickup' | 'delivery', OrderStatus[]> = {
  pickup: ['received', 'accepted', 'preparing', 'ready', 'completed'],
  delivery: ['received', 'accepted', 'preparing', 'out_for_delivery', 'completed'],
};
/** The headline of an order that ended without food: plain words instead of the cheerful ones. */
const ENDED_AS: Partial<Record<OrderStatus, string>> = { rejected: 'This order was not accepted.', expired: 'This order was not accepted.', cancelled: 'This order was cancelled.', no_show: 'This order was not picked up.' };
const done = (o: TrackedOrder, s: OrderStatus) => (o.method === 'delivery' && s === 'completed' ? 'Delivered' : STEP[s]);

function useToken() {
  const [token, setToken] = useState(() => readTrackingToken(location.hash));
  // The website's own links change the address without a hashchange: listen to both.
  useEffect(() => { const on = () => setToken(readTrackingToken(location.hash)); const off = onNavigate(on); window.addEventListener('hashchange', on); return () => { off(); window.removeEventListener('hashchange', on); }; }, []);
  return token;
}

/** Follows the order; in a demo, refreshes as soon as the dashboard (this tab or another) changes it. */
function useOrder(token: string | null) {
  const t = useTracking(client, token, { pollMs: isSimulated ? 4000 : 15000 });
  useEffect(() => demo?.subscribe(() => void t.tracker?.refresh()), [t.tracker]);
  return t;
}

export function OrderPlaced() {
  const token = useToken();
  const t = useOrder(token);
  const tz = useRestaurantTz();
  if (!token) return <NoToken />;
  const o = t.order;
  return (
    <>
      <p className="eyebrow">Order placed</p>
      <h1 className="page-title">{(o && ENDED_AS[o.status]) ?? 'Ticket’s in.'}</h1>
      {isSimulated && <p className="demo-note" role="note">Demo order: no restaurant receives this. It lives in this browser only.</p>}
      {t.status === 'loading' && <p role="status" className="co-sub">Loading your order…</p>}
      {o && (
        <div className="track-grid">
          <Ticket o={o} />
          <div className="track-head">
            <p className="status-line">{o.status === 'received' ? <WithNumerals text={`${o.business.name} will confirm it shortly${o.acceptanceDeadline ? `, by ${timeIn(o.acceptanceDeadline, tz)}` : ''}.`} /> : <>{STATUS[o.status]}{FINAL_BAD.includes(o.status) && o.reason && REASON[o.reason] ? ` — ${REASON[o.reason]}` : ''}</>}</p>
            <p className="track-note">Keep this page’s link to follow your order. Anyone with the link can see it, so share it only with people picking up for you.</p>
            <div className="track-actions">
              <Link to={trackingPath(token, '/track')} className="btn btn-primary">Track this order</Link>
              {__RESTAURANT_MODE__ === 'demo' && <Link to="/admin#/orders" className="btn">View demo dashboard</Link>}
            </div>
            <OrderDetails o={o} />
          </div>
        </div>
      )}
      {t.status === 'not_found' && <NotFound />}
    </>
  );
}

export function Track() {
  const token = useToken();
  const t = useOrder(token);
  if (!token) return <NoToken />;
  const o = t.order;
  return (
    <>
      <h1 className="page-title">Your order</h1>
      {isSimulated && <p className="demo-note" role="note">Demo order: no restaurant receives this.</p>}
      {t.status === 'loading' && <p role="status" className="co-sub">Loading your order…</p>}
      {t.status === 'not_found' && <NotFound />}
      {t.error && t.order && <p className="muted" role="status">Could not refresh just now; showing the last update.</p>}
      {o && (
        <div className="track-grid">
          <Ticket o={o} live />
          <div className="track-head">
            <Status o={o} />
            {__RESTAURANT_MODE__ === 'demo' && o.status !== 'completed' && <p className="track-note"><Link to="/admin#/orders">Open the demo dashboard to move this order along</Link></p>}
            <OrderDetails o={o} />
          </div>
        </div>
      )}
    </>
  );
}

/**
 * The ticket: the order code, the time it is expected, and one typed line per step. A step
 * that happened carries the engine's time; the current one carries the tag.
 */
function Ticket({ o, live = false }: { o: TrackedOrder; live?: boolean }) {
  const tz = useRestaurantTz();
  const final = FINAL_BAD.includes(o.status);
  const open = !final && o.status !== 'completed';
  const at = new Map(o.timeline.map((e) => [e.status, e.at]));
  return (
    <section className="ticket ticket--order" aria-label={`Order ${o.code}`}>
      <p className="ticket-top"><span>{o.business.name}</span><span>{o.method === 'pickup' ? 'Pickup' : 'Delivery'}</span></p>
      <p className="ticket-code">No. <span className="num">{o.code}</span></p>
      {open && (
        <p className="ticket-time">
          <span className="ticket-time-label">{o.asap ? (o.method === 'pickup' ? 'Ready around' : 'Arriving around') : 'Scheduled for'}</span>
          <span className="num ticket-time-value">{timeIn(o.estimatedReadyAt, tz, !o.asap)}</span>
        </p>
      )}
      {final
        ? <p className="ticket-void"><strong>{STATUS[o.status]}</strong>{o.reason && REASON[o.reason] ? ` ${REASON[o.reason]}` : ''}</p>
        : (
          <ol className="log" aria-label="Steps" {...(live ? { 'aria-live': 'polite' as const } : {})}>
            {STEPS[o.method].map((s) => {
              const current = s === o.status;
              const happened = at.has(s);
              return (
                <li key={s} className={current ? 'current' : happened ? 'done' : 'todo'} aria-current={current ? 'step' : undefined}>
                  <span className="log-time num">{at.get(s) ? timeIn(at.get(s)!, tz) : ''}</span>
                  <span className="log-step">{done(o, s)}</span>
                  {current && o.status !== 'completed' && <span className="log-now">Now</span>}
                </li>
              );
            })}
          </ol>
        )}
    </section>
  );
}

function Status({ o }: { o: TrackedOrder }) {
  const final = FINAL_BAD.includes(o.status);
  const tz = useRestaurantTz();
  return (
    <p className={`status-line${final ? ' bad' : ''}`} role="status" aria-live="polite">
      <strong>{STATUS[o.status]}</strong>{final && o.reason && REASON[o.reason] ? ` — ${REASON[o.reason]}` : ''}
      {!final && o.status !== 'completed' && <>, {o.asap ? 'estimated' : 'scheduled for'} <span className="num">{timeIn(o.estimatedReadyAt, tz, !o.asap)}</span></>}
    </p>
  );
}

function OrderDetails({ o }: { o: TrackedOrder }) {
  return (
    <section aria-labelledby="od" className="details">
      <h2 id="od" className="details-title">Details</h2>
      <p className="muted">{o.method === 'pickup' ? 'Pickup' : `Delivery${o.deliveryArea ? ` to ${o.deliveryArea}` : ''}`}, pay {o.payment.method === 'cash' ? 'cash' : 'by card'} in person</p>
      <ul className="lines">
        {o.lines.map((l, i) => (
          <li key={i}>
            <span><span className="num">{l.quantity}</span> × {l.variantName ? <>{l.variantName} </> : null}{l.name}{l.options.length ? <span className="muted"> — {l.options.map((x) => x.name).join(', ')}</span> : null}</span>
            <span className="num">{money(l.lineTotal, o.currency)}</span>
          </li>
        ))}
      </ul>
      <p className="details-total">Total <span className="num">{money(o.total, o.currency)}</span></p>
      {o.business.phone && <p className="muted">Questions? Call <a href={`tel:${o.business.phone}`} className="num">{phone(o.business.phone)}</a>.</p>}
    </section>
  );
}

function NoToken() {
  const mine = myOrders();
  return (
    <div className="page-narrow">
      <h1 className="page-title">Track an order</h1>
      <p className="co-sub">Open the link from your order confirmation to follow it.</p>
      {mine.length > 0 && (
        <div className="my-orders">
          <h2 className="details-title">Orders from this browser</h2>
          <ul>{mine.map((o) => <li key={o.code}><Link to={trackingPath(o.token, '/track')} className="text-link">Order <span className="num">{o.code}</span></Link></li>)}</ul>
        </div>
      )}
    </div>
  );
}
function NotFound() { return <p role="alert" className="problem">We could not find this order. Check that you opened the whole link from your confirmation.</p>; }
