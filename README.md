# Post Oak Smokehouse — Pit board

**Live demo:** https://restaurant-demo-bbq-postoak.vercel.app (simulated orders; the dashboard is included, and changes stay in your browser).

An ordering website for a Central Texas barbecue joint, built on the Profit
Studio Restaurant & Ordering Engine. Meat is sold by the pound until it is
gone, and the home page opens on the board that says so: today's meats in
wide wood type on a smoke-black board, each weight and its price typed in a
column, live from the menu. A meat the engine marks sold out is struck
through with a flat oxblood **SOLD OUT** strip where its prices were, a
weight that is gone is struck on its own, and the board counts what is left
("5 of 6 on the pit"). Choosing a weight is a scale of stops, and the order
is typed on butcher paper: beside the menu, at checkout and while it is
tracked. Sides by the half pint, pint or quart, plates and a tray for four,
pickup and delivery, scheduled orders, checkout, live order tracking and the
restaurant's dashboard are included.

Post Oak Smokehouse is a fictional business; its pictures are AI
illustrations (`PHOTOS.md`).

```sh
npm install
npm run dev            # preview on http://127.0.0.1:5710 (simulated orders, no dashboard)
npm run build:demo     # the public demo in dist/ (demo dashboard, simulated orders)
npm run serve:demo     # serve that build locally
npm run build          # production (needs the restaurant's two public Supabase values)
npm test               # content, business data, fictional data and the three builds
```

Read `AGENTS.md` before changing anything, `CUSTOMIZE.md` for what to change
and where, and `RESTAURANT_ENGINE.md` for how the three modes work.

Code: MIT. Pictures: their own terms, in `PHOTOS.md`.
