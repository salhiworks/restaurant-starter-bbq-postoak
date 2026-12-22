#!/usr/bin/env node
// Builds Post Oak Smokehouse's demo fixture from REAL engine output (contract C-16).
//
// It creates a throwaway database on the engine's LOCAL stack (Postgres
// template + PostgREST + Supabase Auth, all on this computer), configures the
// fictional restaurant through the engine's own owner API — exactly what an
// owner would do in the dashboard — and snapshots what the database returns:
// the admin menu, settings and configuration. It also records real quotes for
// varied carts (src/demo/parity.json) so the demo engine can be checked
// against the database (tests/demo-parity.test.mjs).
//
// Needs the engine's private workspace (the sibling restaurant-engine repo,
// with `npm run db:start` running):
//   RTE_WORKSPACE=../../../restaurant-engine npm run snapshot-fixture
// Local only; it never contacts a hosted service. Fictional business,
// reserved example domains, 555-01xx phone numbers.
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const site = path.resolve(here, '..');
const workspace = path.resolve(process.env.RTE_WORKSPACE || path.join(site, '..', '..', '..', 'restaurant-engine'));
if (!fs.existsSync(path.join(workspace, 'testing', 'local-stack', 'gateway.mjs'))) {
  console.error(`The engine workspace was not found at ${workspace}. Set RTE_WORKSPACE.`);
  process.exit(1);
}
// An isolated database, state file and ports: never the engine's own preview.
const DB = 'rte_postoak_fixture';
process.env.RTE_HARNESS_DB = DB;
process.env.RTE_HARNESS_STATE = path.join(os.tmpdir(), 'rte-postoak-fixture.json');
process.env.RTE_HARNESS_GATEWAY_PORT = '54951';
process.env.RTE_HARNESS_POSTGREST_PORT = '54952';
process.env.RTE_HARNESS_AUTH_PORT = '54953';
const { prepareDatabase, startStack } = await import(path.join(workspace, 'testing', 'local-stack', 'gateway.mjs'));
const H = await import(path.join(workspace, 'apps', 'admin-harness', 'scripts', 'harness.mjs'));

const OWNER = { email: 'owner@postoak-smokehouse.example', password: 'postoak-owner-local-only' };
const PHOTOS = JSON.parse(fs.readFileSync(path.join(site, 'src', 'demo', 'photos.json'), 'utf8'));

await prepareDatabase(DB, { fresh: true, auth: true });
const stack = await startStack({ database: DB, auth: true, siteUrl: 'http://127.0.0.1:5710', gatewayPort: 54951, postgrestPort: 54952, authPort: 54953 });
try {
  const service = H.serviceClient();
  const created = await service.auth.admin.createUser({ email: OWNER.email, password: OWNER.password, email_confirm: true });
  if (created.error) throw new Error(created.error.message);
  await H.superuser((db) => db.query("select restaurant.grant_role($1, 'owner')", [OWNER.email]));
  const owner = await H.signedIn(OWNER);
  const call = (fn, args) => H.call(owner, fn, args);

  // ---- The business -------------------------------------------------------
  await call('restaurant_admin_update_settings', {
    p_patch: {
      businessName: 'Post Oak Smokehouse', phone: '+15125550163', email: 'howdy@postoak-smokehouse.example',
      addressLine1: '1117 Cedar Yard Street', locality: 'Austin', region: 'TX', postcode: '78702', countryCode: 'US',
      currency: 'USD', locale: 'en-US', timeZone: 'America/Chicago',
      // The meat is already smoked: an order is sliced, weighed and wrapped.
      pickupEnabled: true, pickupPrepMinutes: 10, deliveryEnabled: true, deliveryPrepMinutes: 40,
      acceptanceMode: 'manual', acceptanceExpiryMinutes: 10, laterTodayEnabled: true, scheduledDaysAhead: 3, slotMinutes: 15,
      // A fictional combined rate for prepared food (the owner sets the real one).
      taxMode: 'exclusive', taxRatePpm: 82500, taxLabel: 'Sales tax', taxDeliveryFee: false,
    },
  });
  const P = (weekday, opens, closes) => ({ weekday, opens, closes });
  // Lunch until the pit is empty: closed Monday, later on Friday and Saturday, early on Sunday.
  await call('restaurant_admin_save_hours', {
    p_kind: 'opening',
    p_hours: [P(2, '11:00', '20:00'), P(3, '11:00', '20:00'), P(4, '11:00', '20:00'), P(5, '11:00', '21:00'), P(6, '11:00', '21:00'), P(7, '11:00', '18:00')],
  });
  // Online ordering around the clock, so the DEMO takes orders whenever someone
  // tries it (a demo convenience: a real restaurant sets its own ordering hours).
  await call('restaurant_admin_save_hours', { p_kind: 'ordering', p_hours: [1, 2, 3, 4, 5, 6, 7].map((d) => P(d, '00:00', '00:00')) });
  await call('restaurant_admin_save_zone', { p_zone: { name: 'East Austin', fee: 299, minimum: 2000, freeOver: 6000, active: true } });
  await call('restaurant_admin_save_zone', { p_zone: { name: 'Cherrywood', fee: 399, minimum: 2500, active: true, postcodes: [{ postcode: '78722' }] } });
  await call('restaurant_admin_save_zone', { p_zone: { name: 'Mueller & Windsor Park', fee: 449, minimum: 3000, active: true, postcodes: [{ postcode: '78723' }] } });
  await call('restaurant_admin_save_zone', { p_zone: { name: 'Travis Heights', fee: 549, minimum: 3500, active: true, postcodes: [{ postcode: '78704' }] } });
  await call('restaurant_admin_save_zone', { p_zone: { name: 'Montopolis', fee: 499, minimum: 3000, active: false, postcodes: [{ postcode: '78741' }] } });
  await call('restaurant_admin_save_payment_methods', { p_methods: [{ code: 'cash', enabled: true, pickup: true, delivery: true }, { code: 'card_in_person', enabled: true, pickup: true, delivery: true }] });

  // ---- Option groups --------------------------------------------------------
  // What an option brings into a dish. Every dish that offers it says "may contain",
  // so a choice never adds an allergen the page did not mention.
  const BRINGS = {
    'Creamed corn': ['milk'],
    'Jalapeño cheddar': ['milk'],
    'Jalapeño cornbread': ['gluten', 'eggs', 'milk'],
    'Mac & cheese': ['gluten', 'eggs', 'milk'],
    'Melted cheddar': ['milk'],
    'Mustard sauce': ['mustard'],
    'Potato salad': ['eggs', 'celery', 'mustard'],
    'Turkey': ['milk'],
    'White bread': ['gluten'],
  };
  const broughtBy = new Map();
  const group = async (g) => {
    const { id } = await call('restaurant_admin_save_modifier_group', { p_group: g });
    broughtBy.set(id, g.options.flatMap((x) => BRINGS[x.name] ?? []));
    return id;
  };
  const withOptions = (i) => {
    if (!i.allergens) return i;
    const stated = new Set(i.allergens.map((x) => x.code));
    const added = [...new Set((i.groupIds ?? []).flatMap((id) => broughtBy.get(id) ?? []))].filter((code) => !stated.has(code));
    // A dish is not called gluten-free or dairy-free when one of its own options is not.
    const off = [added.includes('gluten') && 'gluten_free', added.includes('milk') && 'dairy_free'];
    return {
      ...i,
      allergens: [...i.allergens, ...added.map((code) => ({ code, level: 'may_contain' }))],
      ...(i.dietaryTags ? { dietaryTags: i.dietaryTags.filter((tag) => !off.includes(tag)) } : {}),
    };
  };
  const o = (name, priceDelta = 0, isDefault = false) => ({ name, priceDelta, isDefault });
  const cut = await group({ name: 'Cut', description: 'Moist is from the point, with the fat. Lean is from the flat.', min: 1, max: 1, options: [o('Moist', 0, true), o('Lean'), o('Half and half')] });
  const ribCut = await group({ name: 'Ribs', min: 1, max: 1, options: [o('Pork spare ribs', 0, true), o('Baby back ribs', 200)] });
  const sides = { mac: 'Mac & cheese', tater: 'Potato salad', beans: 'Pinto beans', slaw: 'Vinegar slaw', corn: 'Creamed corn' };
  const withIt = await group({ name: 'On the tray', description: 'Free. Sauce always comes on the side.', min: 0, max: 5, options: [o('Pickles', 0, true), o('Sliced onion', 0, true), o('Pickled jalapeños'), o('White bread', 0, true), o('Sauce on the side')] });
  const sauce = await group({ name: 'Sauce on the side', description: 'Up to two cups.', min: 0, max: 2, options: [o('House sauce'), o('Espresso chile sauce'), o('Mustard sauce')] });
  const link = await group({ name: 'Link', min: 1, max: 1, options: [o('Original beef', 0, true), o('Jalapeño cheddar', 50), o('Hot guts', 50)] });
  const plateMeats2 = await group({ name: 'Two meats', description: 'About a third of a pound each.', min: 2, max: 2, options: [o('Brisket', 200), o('Pork ribs'), o('Turkey'), o('Pulled pork'), o('Sausage link')] });
  const plateMeats3 = await group({ name: 'Three meats', description: 'About a third of a pound each.', min: 3, max: 3, options: [o('Brisket', 200), o('Pork ribs'), o('Turkey'), o('Pulled pork'), o('Sausage link')] });
  const plateSides = await group({ name: 'Two sides', min: 2, max: 2, options: Object.values(sides).map((s) => o(s)) });
  const traySides = await group({ name: 'Three sides', description: 'A pint of each.', min: 3, max: 3, options: Object.values(sides).map((s) => o(s)) });
  const bread = await group({ name: 'Bread', min: 1, max: 1, options: [o('White bread', 0, true), o('Jalapeño cornbread', 150)] });
  const sandwichAdd = await group({ name: 'Add to it', description: 'Up to three.', min: 0, max: 3, options: [o('Pickles'), o('Sliced onion'), o('Pickled jalapeños', 50), o('Vinegar slaw', 75), o('Melted cheddar', 100)] });
  const tea = await group({ name: 'Tea', min: 1, max: 1, options: [o('Sweet', 0, true), o('Unsweet'), o('Half and half')] });
  const soda = await group({ name: 'Flavor', min: 1, max: 1, options: [o('Cane-sugar cola', 0, true), o('Red cream soda'), o('Grapefruit'), o('Root beer')] });

  // ---- Menu -------------------------------------------------------------------
  const cat = async (c) => (await call('restaurant_admin_save_category', { p_category: c })).id;
  const pound = await cat({ name: 'By the pound', description: 'Smoked overnight over post oak, sliced when you order and weighed on butcher paper. Pickles, onion and white bread come free.' });
  const plates = await cat({ name: 'Plates & trays', description: 'Meat, sides and bread on one tray, for one or for the table.' });
  const sandwiches = await cat({ name: 'Sandwiches', description: 'On a toasted bun, sauce on the side.' });
  const sidesCat = await cat({ name: 'Sides', description: 'Made every morning. Half pint for one, quart for the table.' });
  const sweets = await cat({ name: 'Sweets', description: 'Made here, a few every day.' });
  const drinks = await cat({ name: 'Drinks' });

  const A = (codes, may = []) => ({ allergenInfo: 'provided', allergens: [...codes.map((code) => ({ code, level: 'contains' })), ...may.map((code) => ({ code, level: 'may_contain' }))] });
  const v = (name, price) => ({ name, price });
  const ids = {};
  const item = async (i) => { ids[i.name] = (await call('restaurant_admin_save_item', { p_item: { allowInstructions: true, ...withOptions(i) } })).id; return ids[i.name]; };
  // White bread comes free with the meat; it is listed with the meats that carry it.
  const BREAD = ['gluten'];
  await item({ categoryId: pound, name: 'Brisket', description: 'Prime brisket rubbed with salt and coarse pepper, smoked about fourteen hours.', variants: [v('¼ lb', 900), v('½ lb', 1750), v('1 lb', 3400)], groupIds: [cut, withIt, sauce], ...A([], BREAD), maxQuantity: 10 });
  await item({ categoryId: pound, name: 'Pork ribs', description: 'Spare ribs with a black-pepper and brown-sugar bark, or baby backs.', variants: [v('½ lb', 1400), v('1 lb', 2700), v('Full rack', 6200)], groupIds: [ribCut, withIt, sauce], ...A([], BREAD), maxQuantity: 10 });
  await item({ categoryId: pound, name: 'Beef rib', description: 'A single plate short rib, about a pound and a half on the bone. Always the first to go.', variants: [v('½ lb', 2000), v('1 lb', 3900)], groupIds: [withIt, sauce], ...A([], BREAD), maxQuantity: 6 });
  await item({ categoryId: pound, name: 'Turkey', description: 'Whole breast brushed with butter, smoked until it barely holds together.', variants: [v('¼ lb', 700), v('½ lb', 1350), v('1 lb', 2600)], groupIds: [withIt, sauce], ...A(['milk'], BREAD), maxQuantity: 10 });
  await item({ categoryId: pound, name: 'Pulled pork', description: 'Shoulder smoked until it falls apart, pulled by hand and tossed in its own juices.', variants: [v('¼ lb', 650), v('½ lb', 1250), v('1 lb', 2400)], groupIds: [withIt, sauce], ...A([], BREAD), maxQuantity: 10 });
  await item({ categoryId: pound, name: 'Sausage', description: 'Coarse-ground links made here and smoked in natural casings. Hot guts are beef with garlic and red chile.', variants: [v('One link', 650), v('Three links', 1800)], groupIds: [link, withIt, sauce], ...A([], ['milk', ...BREAD]), maxQuantity: 10 });
  await item({ categoryId: plates, name: 'Two-meat plate', description: 'Two meats, two sides, pickles, onion and bread.', price: 2400, groupIds: [plateMeats2, plateSides, bread, sauce], ...A(['gluten'], ['milk', 'eggs']), maxQuantity: 10 });
  await item({ categoryId: plates, name: 'Three-meat plate', description: 'Three meats, two sides, pickles, onion and bread.', price: 3100, groupIds: [plateMeats3, plateSides, bread, sauce], ...A(['gluten'], ['milk', 'eggs']), maxQuantity: 10 });
  await item({ categoryId: plates, name: 'The tray for four', description: 'A pound of brisket, a pound of pork ribs, four links, three pints of sides, pickles, onion and a loaf of white bread.', price: 11800, groupIds: [traySides, sauce], ...A(['gluten', 'milk'], ['eggs']), maxQuantity: 4 });
  await item({ categoryId: sandwiches, name: 'Chopped brisket', description: 'Chopped brisket ends with pickles and onion on a toasted bun.', price: 1400, groupIds: [sandwichAdd, sauce], ...A(['gluten', 'milk', 'eggs', 'sesame']), maxQuantity: 10 });
  await item({ categoryId: sandwiches, name: 'Pulled pork sandwich', description: 'Pulled pork piled high, vinegar slaw on top.', price: 1250, groupIds: [sandwichAdd, sauce], ...A(['gluten', 'milk', 'eggs', 'sesame']), maxQuantity: 10 });
  await item({ categoryId: sandwiches, name: 'Sausage wrap', description: 'A link split and griddled, wrapped in white bread with pickles and onion.', price: 900, groupIds: [link, sandwichAdd, sauce], ...A(['gluten'], ['milk']), maxQuantity: 10 });
  const SIDE = (name, description, al, tags) => item({ categoryId: sidesCat, name, description, variants: [v('Half pint', 450), v('Pint', 850), v('Quart', 1550)], ...al, dietaryTags: tags, maxQuantity: 10 });
  await SIDE('Mac & cheese', 'Elbows baked with sharp cheddar and a crisp top.', A(['gluten', 'milk', 'eggs']), ['vegetarian']);
  await SIDE('Potato salad', 'Red potatoes, yellow mustard, dill pickle and celery.', A(['eggs', 'mustard', 'celery']), ['vegetarian', 'gluten_free']);
  await SIDE('Pinto beans', 'Slow-cooked with chile and brisket trimmings.', A([]), ['gluten_free', 'dairy_free']);
  await SIDE('Vinegar slaw', 'Cabbage and carrot in cider vinegar, no mayo. Cold and sharp.', A([]), ['vegan', 'gluten_free']);
  await SIDE('Creamed corn', 'Sweet corn cooked down with cream and a little jalapeño.', A(['milk']), ['vegetarian', 'gluten_free']);
  await item({ categoryId: sweets, name: 'Banana pudding', description: 'Vanilla custard, ripe banana and vanilla wafers, layered in a cup.', price: 650, ...A(['gluten', 'milk', 'eggs']), dietaryTags: ['vegetarian'], maxQuantity: 8 });
  await item({ categoryId: sweets, name: 'Pecan pie', description: 'Texas pecans in a dark brown-sugar filling. Whole pies for a day you choose ahead.', variants: [v('Slice', 700), v('Whole pie', 3800)], ...A(['gluten', 'milk', 'eggs', 'nuts']), dietaryTags: ['vegetarian'], maxQuantity: 6 });
  await item({ categoryId: drinks, name: 'Iced tea', description: 'Brewed every morning.', variants: [v('Regular', 325), v('Large', 425)], groupIds: [tea], ...A([]), dietaryTags: ['vegan', 'gluten_free'], maxQuantity: 8 });
  await item({ categoryId: drinks, name: 'Fresh lemonade', description: 'Squeezed every morning.', variants: [v('Regular', 400), v('Large', 525)], ...A([]), dietaryTags: ['vegan', 'gluten_free'], maxQuantity: 8 });
  await item({ categoryId: drinks, name: 'Bottled soda', description: 'Made with cane sugar, in a glass bottle.', price: 375, groupIds: [soda], ...A([]), dietaryTags: ['vegan', 'gluten_free'], maxQuantity: 8 });
  await item({ categoryId: drinks, name: 'Sparkling water', description: 'Mineral water, in a glass bottle.', price: 300, ...A([]), dietaryTags: ['vegan', 'gluten_free'], maxQuantity: 8 });

  // Today the beef rib is gone and so is the last full rack (the engine marks them; the site only shows it).
  // "Until it's gone" is the engine's own sold-out state: nothing is counted or estimated anywhere.
  const adminMenu = await call('restaurant_admin_get_menu');
  const all = () => adminMenu.categories.flatMap((c) => c.items);
  const fullRack = all().find((i) => i.id === ids['Pork ribs']).variants.find((x) => x.name === 'Full rack');
  // Sold out "until I turn it back on", so the demo's examples never expire (a dated "available again"
  // time would quietly end them). Real restaurants choose their own; production behaviour is unchanged.
  await call('restaurant_admin_set_sold_out', { p_kind: 'variant', p_id: fullRack.id, p_until: 'indefinitely' });
  await call('restaurant_admin_set_sold_out', { p_kind: 'item', p_id: ids['Beef rib'], p_until: 'indefinitely' });
  // The engine opens online ordering only after one test order went through the kitchen.
  const lem = all().find((i) => i.id === ids['Fresh lemonade']);
  const tcart = { fulfillment: { method: 'pickup' }, lines: [{ itemId: lem.id, quantity: 1, variantId: lem.variants[0].id }] };
  const tq = await call('restaurant_admin_quote_test_order', { p_cart: tcart });
  const tr = await call('restaurant_admin_place_test_order', {
    p_request: { idempotencyKey: crypto.randomBytes(32).toString('base64url'), cart: tcart, quoteFingerprint: tq.fingerprint, customer: { name: 'Test order', phone: '+15125550100', email: OWNER.email }, paymentMethod: 'cash' },
  });
  const tid = await H.idOf(owner, tr.code);
  for (const to of ['accepted', 'preparing', 'ready', 'completed']) await H.transition(owner, tid, to);
  await call('restaurant_admin_open_ordering');

  // ---- Snapshot -------------------------------------------------------------
  const menu = await call('restaurant_admin_get_menu');
  const settings = await call('restaurant_admin_get_settings');
  const configuration = await call('restaurant_admin_get_configuration');
  // Photos are the starter's own files (public/photos), listed by item name in src/demo/photos.json.
  const missingPhotos = [];
  for (const c of menu.categories) for (const i of c.items) {
    const file = PHOTOS.items[i.name];
    if (file) {
      if (!fs.existsSync(path.join(site, 'public', file))) missingPhotos.push(file);
      i.image = file;
    }
  }
  const pick = (x, keys) => Object.fromEntries(keys.map((k) => [k, x[k]]));
  const fixture = {
    format: 'restaurant-engine-demo-fixture@1',
    source: 'Snapshot of restaurant_admin_get_menu / _get_settings / _get_configuration from a local engine database configured by scripts/snapshot-fixture.mjs (fictional data).',
    menu: { ...menu, revision: 1 },
    settings: pick(settings, ['businessName', 'phone', 'email', 'addressLine1', 'addressLine2', 'locality', 'region', 'postcode', 'countryCode',
      'currency', 'locale', 'timeZone', 'taxMode', 'taxRatePpm', 'taxLabel', 'taxDeliveryFee', 'acceptanceMode', 'acceptanceExpiryMinutes',
      'emailRequired', 'pickupEnabled', 'pickupPrepMinutes', 'pickupMinimum', 'deliveryEnabled', 'deliveryPrepMinutes', 'laterTodayEnabled',
      'scheduledDaysAhead', 'slotMinutes', 'slotCapacity', 'maxLines', 'maxQuantityPerLine', 'maxItemsPerOrder', 'maxOpenOrdersPerPhone',
      'ordersPerHourCap', 'retentionDays', 'trackingAccessDays']),
    configuration: { hours: configuration.hours, closures: [], deliveryZones: configuration.deliveryZones, paymentMethods: configuration.paymentMethods },
  };

  // ---- Parity evidence: the public menu and real quotes for varied carts ----
  const visitor = H.client();
  const publicMenu = await H.call(visitor, 'restaurant_get_menu');
  const status = await H.call(visitor, 'restaurant_get_ordering_status');
  const orderable = publicMenu.categories.flatMap((c) => c.items).filter((i) => i.available && (i.variants.length ? i.variants.some((x) => x.available) : i.price !== null));
  let seed = 41;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const choice = (a) => a[Math.floor(rand() * a.length)];
  const zones = status.methods.delivery.zones ?? [];
  const ZONE_POSTCODE = { Cherrywood: '78722', 'Mueller & Windsor Park': '78723', 'Travis Heights': '78704' };
  const carts = [];
  for (let n = 0; n < 60; n++) {
    const lines = [];
    for (let k = 0, count = 1 + Math.floor(rand() * 4); k < count; k++) {
      const it = choice(orderable);
      const line = { itemId: it.id, quantity: 1 + Math.floor(rand() * 3) };
      if (it.variants.length) line.variantId = choice(it.variants.filter((x) => x.available)).id;
      const options = [];
      for (const g of it.modifierGroups) {
        const avail = g.options.filter((x) => x.available);
        const want = Math.max(g.min, Math.floor(rand() * 3));
        for (const op of avail.slice(0, Math.min(want, g.max ?? want, avail.length))) options.push(op.id);
      }
      if (options.length) line.options = options;
      lines.push(line);
    }
    const zone = choice(zones);
    carts.push({ fulfillment: n % 3 === 0 && zone ? { method: 'delivery', zoneId: zone.id, ...(zone.postcodeRequired ? { postcode: ZONE_POSTCODE[zone.name] } : {}) } : { method: 'pickup' }, lines });
  }
  const sized = orderable.find((i) => i.variants.length);
  carts.push({ fulfillment: { method: 'pickup' }, lines: [{ itemId: sized.id, quantity: 1 }] }); // a missing size: refused
  carts.push({ fulfillment: { method: 'pickup' }, lines: [{ itemId: ids['Beef rib'], quantity: 1 }] }); // sold out: refused
  carts.push({ fulfillment: { method: 'pickup' }, lines: [] });
  const quotes = [];
  for (const cart of carts) {
    const { data } = await visitor.rpc('restaurant_quote', { p_cart: cart });
    quotes.push({ cart, answer: data });
  }

  fs.writeFileSync(path.join(site, 'src', 'demo', 'fixture.json'), `${JSON.stringify(fixture, null, 2)}\n`);
  fs.writeFileSync(path.join(site, 'src', 'demo', 'parity.json'), `${JSON.stringify({ publicMenu, quotes }, null, 2)}\n`);
  const items = menu.categories.reduce((n, c) => n + c.items.length, 0);
  console.log(`Wrote src/demo/fixture.json: ${menu.categories.length} categories, ${items} items, ${menu.modifierGroups.length} option groups, ${configuration.deliveryZones.length} delivery areas.`);
  console.log(`Wrote src/demo/parity.json: ${quotes.length} real quotes (${quotes.filter((q) => q.answer.ok).length} priced, ${quotes.filter((q) => !q.answer.ok).length} refused).`);
  if (missingPhotos.length) console.log(`Photos listed but not in public/: ${missingPhotos.join(', ')}`);
} finally {
  await stack.stop();
  await H.superuser(async () => {}).catch(() => {});
}
process.exit(0);
