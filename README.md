# Bundle Builder

A home security bundle builder: pick cameras, a plan, sensors and accessories in four steps and see the bundle add up in a review panel next to it. React + Vite on the front, a small Express API serving the catalog.

## Running it

Needs Node 20.19+ (built with Node 24).

```
npm install
npm run dev      # client on http://localhost:5173, API on http://localhost:4000
npm run build    # builds client and server
npm test         # Jest, client and server
npm run lint
```

The client proxies `/api` to port 4000. If the API isn't running (or fails), the client imports `data/catalog.json` directly, so `npm run dev -w client` on its own works too.

## Structure

- `client/src/components` - the builder steps, product card, stepper and review panel
- `client/src/state` - reducer, selectors and localStorage helpers, with their tests
- `client/src/lib` - catalog loading and price formatting
- `server/src` - the Express app (`/api/catalog`) and its test
- `data/catalog.json` - steps, review groups, products, shipping and financing text, shared by both

## Decisions

- Quantities live in one map keyed by line: `productId` for products without variants, `productId:variantId` for the rest. Each color keeps its own qty, the card stepper edits the active variant's key, and the review panel lists every key above 0. That's what keeps the card and review steppers in sync without extra wiring.
- State is Context + `useReducer`. The builder and the review panel read the same state, the app is small, and a reducer keeps every update in one place and easy to test. Derived values (lines, totals, selected counts) are plain selector functions, not stored.
- The catalog comes from `GET /api/catalog` with the local JSON as a fallback, so the UI is fully data-driven but doesn't depend on the server being up. The server reads the file on each request and returns a 500 with a short message if it's missing or broken.
- The plan is a subscription, so it's capped at 1 with `maxQty` in the catalog: its card stepper goes between 0 and 1, and an older save with more is cut back to 1. The review line has no stepper, as in the design.
- Prices are stored in cents to avoid float rounding and formatted only for display.
- "Save my system for later" writes the qty map and the active variant per product to localStorage (`bundle-builder:system`). The open step isn't saved. On load a saved system is restored, otherwise you get the design's starting state. Broken saved data is ignored, and single bad values (a negative qty, a color that no longer exists) are dropped.

## Design notes

Places where the design was inconsistent and what I went with:

- Frames 1735 and 1736 are both 1440px wide. 1735 is used for desktop because the brief describes the review panel next to the builder, while 1736 stacks it below, so 1736 is the in-between layout. Phones follow the iPhone frame.
- Wyze Cam Pan v3: the card says $34.98 / $39.98, but the review line for 2 says $47.98 / $57.98. I used $23.99 / $28.99 per unit so the review and totals match the design. The "Save 12%" badge is kept as designed text.
- The card minus button is disabled only at 0.
- The financing line ("as low as $19.19/mo") is fixed text from the JSON, not calculated.
- The Sense Hub is required and locked at 1 (free), as in the design.
- The struck-through total ($238.81) leaves out the shipping discount, because that's the only way the design's numbers add up.
- Card spacing and text width vary slightly between cards in the design. All cards share one layout. Review lines use one gap and centered prices, where the design mixes them.
- A card with colors stays selected while any of its colors has a qty above 0, even if the active color is at 0, so switching colors doesn't make it look unselected.
- The iPhone frame titles the plan section "Home monitoring plan". It's "Plan" everywhere, like desktop.
- Step 4 has no Next button, since there's no step after it.
- Breakpoints are where each layout stops fitting: around 744px, 860px and 1240px. The tablet camera grid steps down from 5 to 3 columns.

## Not done / next steps

- Checkout isn't connected, it just shows a short message.
- "Learn More" links don't go anywhere.
- No component or end-to-end tests in the repo. The UI was checked against Figma and with Playwright locally.
- The client trusts the catalog shape. A schema check on both sides would be worth adding if the data ever comes from somewhere else.
- Saved quantities aren't matched against the current catalog, so a renamed product would just lose its saved qty.
- The designs don't show product cards on phones or steps 2-4 opened at smaller sizes, so those layouts are my call.


Done By : FullStack Akram Saeed Almnajed .
