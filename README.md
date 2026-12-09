# Simbiat · Storefront and Production Foundations

November 14 tax integration: [product-specific tax setup is deployed and verified](docs/tax-integration-2026-11-14.md) in commit `a7d0221`, Vercel deployment `J8Gx75DMkeJQ4qwUGE3EHddcCVEk`. Live Stripe's Texas registration is scheduled for **November 23, 2026 at midnight CST**. Codes cover 19 products / 28 prepared live variants; five food products await serving/category or milk-substitute confirmation and are blocked from live checkout. Six Stripe estimates, 16 payment/database tests, ten desktop/mobile checkout UI checks, four email tests and build/TypeScript passed. One unpaid live session verified the actual Stripe tax code, genuine expiration webhook and full stock restoration. Public desktop/mobile checks pass and checkout stays sandbox-only. Active-permit recheck and final paid-order/fulfillment/policy acceptance remain outstanding. No live payment, automatic launch or email send occurred. Earlier dated updates below are historical where superseded.

November 10 follow-up: [latest confirmed merch details and permit status](docs/client-feedback-2026-11-10.md), [current unsent reply](docs/simbiat-november-10-reply.md). **12 per T-shirt design at $25 each; 12 caps at $35 each, one adjustable size.** Shirt-size allocation remains pending. The Texas permit application is submitted and awaiting approval; checkout stays in test mode.

November 3 follow-up: [client requests, merch mappings and tax research](docs/client-feedback-2026-11-03.md), [unsent reply](docs/simbiat-november-3-reply.md). Nigerian dates now has the existing Google search link. Three CMS merch previews use all five supplied photos and confirmed shirt sizes M/L/XL/XXL; prices, stock and cap sizing await Simbiat’s details. Deployed through GitHub using the project account; all six public desktop/mobile checks passed. Simbiat confirms **no active Texas sales-tax permit or other-state registrations**. Public checkout remains in test mode.

October 31 live-payment preparation: [implementation, deployment and launch gate](docs/stripe-live-readiness-2026-10-31.md). Live checkout support, signed webhook, receipts and separate 24-variant/1,020-unit inventory are deployed. A genuine unpaid live expiration check passed and restored stock; no charge was made. Public purchases remain in test mode pending confirmed tax registrations/product treatment; the user does not know those details.

October 31 Stripe check: the [live account audit](docs/stripe-live-readiness-2026-10-31.md), using the user-designated `STRIPE_API_KEY`, confirms payments and payouts enabled and active card payments. The website remains sandbox-only; live integration and checkout testing still need completion.

October 30 follow-up: [client requests and verification](docs/client-feedback-2026-10-30.md) and [unsent reply](docs/simbiat-october-30-reply.md). **Nigerian dates** is published and verified on Tiger Nut Drink. Owner access for **iyayusufspantry@gmail.com** is granted in production using her verified Clerk account ID; the existing production source was redeployed successfully, preserving other owner permissions. Simbiat can refresh her dashboard. The user has purchased the mailbox: IDR 105,228 paid, active through October 30, 2027. The user is covering the first year as a courtesy with no reimbursement due; future renewals remain separate. Delivery tests/sign-in handover and live-payment completion remain pending. The supplied screenshots confirm the social proposal was sent October 27; no acceptance is inferred.

October 24 email/image update: [client instructions and cover mappings](docs/client-feedback-2026-10-24.md), [current stock allocations](docs/starting-stock-2026-10-24.json) and [unsent reply](docs/simbiat-october-24-reply.md). Egusi, ogbono and palm oil now have **20 per size, 40 per product**. The accepted time is 4 PM Central Time; no new meeting date is inferred. The supplied food collage and cap cover the community/Merch homepage highlights. See the record for publication and deployment status.

Latest intake, October 24: [meeting decisions and action register](docs/client-meeting-2026-10-24.md). Local revisions add ingredient search links and compact community-story previews. The later meeting discussion pauses paid recipe products while Simbiat builds a content library. She reports 50/50 ownership with her mother; Stripe and mailbox setup remain unverified follow-ups. See the record for validation and deployment status.

Latest client intake, October 22: [business details and follow-ups](docs/client-feedback-2026-10-22.md), [starting stock](docs/starting-stock-2026-10-22.json), and [new unsent reply](docs/simbiat-october-22-reply.md). Simbiat confirms the LLC, address/phone, herself as responsible person, and **50 per product**; three products still need size allocation. The original snack collage at `public/1792604044512blob.jpg`, phone and contact wording were published on October 23 after Contentful access was restored. Public desktop/mobile CMS checks passed. Full-image layout and call-link changes are deployed; all 12 final desktop/mobile checks passed on the public site. `info@iyayusufspantry.com` needs an email-plan check; email hosting and any additional setup/subscription costs are separate from website development. Recipes will take longer. These updates supersede the matching pending items below. Scope is site changes and reply draft only; Stripe remains deferred. No live sales, mailbox or meeting has been activated.

Latest client follow-up, October 16: [saved context](docs/client-feedback-2026-10-16.md) and [current unsent reply](docs/simbiat-october-16-reply.md). Chin Chin now displays **16 oz jar**, replacing the provisional 7 oz label; its price/variants are preserved. KTC monitor/Chrome details and three possible review dates are supplied. The owner approved 2560 × 1440 as the working monitor resolution; zoom/scaling remain unknown and “CST” needs clarification. Starting stock, client materials, Stripe account status and the developer's live-sales implementation remain pending. This supersedes those details in the older updates below.

A storefront prototype with Clerk accounts and Contentful-managed website content. This is **not a production store or an approved final design**. Optional Stripe sandbox checkout persists test orders and stock in PostgreSQL. Protected owner operations, a contact inbox, confirmed newsletter subscriptions, and an email queue are implemented; enabling them requires the business configuration described in [Store operations](docs/operations.md). Live payments and analytics remain unconnected.

Deployed on Vercel at [www.iyayusufspantry.com](https://www.iyayusufspantry.com). The Contentful webhook is registered and an authenticated revalidation returned HTTP 200 on 24 September 2026. Public sandbox payment activation and the Stripe signing-secret match still need deployment configuration. See [Feature audit](docs/feature-audit.md) for verification results.

## Development record

Historical implementation: [October 14 website feedback work](docs/client-feedback-2026-10-14.md) deploys the wider layout, larger text, homepage banner, photo zoom/viewer and reading settings, and publishes Merch plus the provisional 7 oz Chin Chin jar. [Original feedback/current status](docs/client-feedback-2026-10-13.md) and [unsent reply](docs/simbiat-october-13-reply.md) are updated. The owner confirmed no stock/live-Stripe details are available yet; real-sales checks and client materials remain pending. Use this update alongside the correspondence audit below.

Current client decisions and follow-ups are recorded in the [October 5 email audit](docs/client-email-audit-2026-10-05.md): 90 messages across 19 threads, verified attachments, full US$500 build payment acknowledged, and outstanding launch/handover actions. This record supersedes historical commercial, sample-catalog and account-setup descriptions in this README.

- [Contentful editing guide](docs/contentful-editing.md): edit page text, policy/article sections, menus, colours and contact details through linked entries with ordinary fields. The reference migration preserves existing content and hides the archived JSON editors.
- [Client context](docs/client-context.md): confirmed branding, supplied catalog, payment/account history, and remaining acceptance checks.
- [Development log](docs/development-log.md): changes, validation results, evidence, and pending client dependencies.
- [Foundation architecture](docs/production-foundations.md): implementation boundaries, API, inventory/order rules, integration checklist, and repeatable validation.
- [Content model](docs/content-model.md) and [product intake CSV](docs/product-intake.csv): preparation for client content and CMS setup.
- [Contentful integration](docs/contentful-migration.md): 11 active content types, 107 published entries, 16 assets, editing instructions and secured cache revalidation. Registering the remote webhook requires the revalidation route and matching secret to be available on the deployed site.
- [Before screenshots](artifacts/milestones/01-foundations/before/index.html) and [current screenshot gallery](artifacts/screenshots/index.html).
- [Foundation progress PDF](artifacts/pdf/Simbiat-Foundation-Progress.pdf): summary and desktop/mobile review images. Regenerate with `npm run export:foundations` after screenshots.
- Archive each reviewed milestone with `npm run archive:milestone -- 01-foundations after` (use a new stage name for later captures). Archives live under `artifacts/milestones/` and are Git-ignored.

## Run locally

For working local test payments, follow [Stripe sandbox setup](docs/stripe-payments.md): `npm run payments:setup`, then `npm run payments:dev`. The checkout uses Stripe-hosted test payments while this feature is enabled. The prototype walkthrough below applies when `STRIPE_CHECKOUT_ENABLED=false`.

Use Node.js 20.9 or newer. Add `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` from the intended Clerk application to `.env` or `.env.local` before starting or building. Both files are Git-ignored; never commit the secret key. CLI login is optional when keys are configured directly.

Also configure `CONTENTFUL_SPACE_ID`, `CONTENTFUL_ENVIRONMENT=master`, `CONTENTFUL_DELIVERY_TOKEN`, and `CONTENTFUL_REVALIDATION_SECRET`. Contentful must contain the published site entries and assets before the app can build or render. `CMA_TOKEN` is needed only for management scripts. Contentful credentials are server-only; there is no local-content fallback.

```bash
corepack pnpm install --frozen-lockfile
npm run dev
```

Dependency installs use the pnpm version pinned in `package.json`, matching Vercel. Use `corepack pnpm add` when adding packages and commit the updated `pnpm-lock.yaml` with `package.json`. Running scripts with `npm run` is still supported.

Open [http://localhost:3000](http://localhost:3000).

- **[/scope](http://localhost:3000/scope)** — proposed scope, customer flow, assumptions, security approach, materials, exclusions, and 15 open decisions.
- **[/prototype](http://localhost:3000/prototype)** — presentation directory linking to every proposed screen.
- **[/shop](http://localhost:3000/shop)** — 15 sample products across five categories.
- **[/prototype/owner](http://localhost:3000/prototype/owner)** — fictional order and stock workspace. Changes reset on refresh and do not update the storefront.

Clerk provides account sign-in, sign-up, and profile/sign-out controls in the desktop header and mobile menu, plus `/sign-in` and `/sign-up` pages. Its UI uses the storefront's shadcn theme and requires access to Clerk's services. Create a first test account using **Sign up**; successful authentication shows a profile button. Storefront browsing and guest checkout remain public. `/prototype/owner` contains public sample data; the separate `/owner` dashboard requires a server-configured owner allowlist and operates on persisted records.

The interface loads the Iya Yusuf's Pantry logo and supplied photography from Contentful, with code-drawn illustrations for products without photography and system fonts.

The storefront theme uses cream, mint, navy, and the confirmed `#06ad8f` green, with a darker green for accessible text and buttons. Edit Contentful Site settings for brand colors and images; structural styling remains in `styles/brand.css`. Supplied assortment photos are editorial references; only clearly labeled red palm oil is mapped to a specific sample product. Current catalogue details and packaging still require client approval.

## Present the customer flow

1. Open a product, such as `/shop/classic-chin-chin`.
2. Select a size and dietary option, adjust quantity, and add it to the bag.
3. Open `/cart`, change quantities, or remove items.
4. Continue to guest checkout. Use **Check sample availability** to recalculate prices and check sample stock on the server. Only product selections are sent. Use sample contact/shipping details only.
5. **Place order** shows “Prototype only — no payment was processed.” It does not create an order or navigate automatically.
6. Use **Preview the order confirmation screen** to continue the demonstration.
7. Open `/prototype/owner` to review sample order fulfillment and stock editing. `/scope` remains the historical scope presentation; the development log records current progress.

The cart, checkout, and screen directory have a **Load sample cart** button. An empty cart is the default. “Buy now” adds the selected configuration and opens the checkout preview.

Mock cart selections survive refreshes within the browser tab through `sessionStorage`. With the integration flags disabled, prototype forms do not store or transmit contact/address details or newsletter addresses. Enabled contact/newsletter forms persist their submissions as described in [Store operations](docs/operations.md). Account information entered into Clerk's authentication UI is handled by Clerk, and sandbox payment details are entered on Stripe's hosted page. The scope materials checklist is temporary review state, not a submission.

The shared cart uses Zustand with a store per `CartProvider` instance. Components select only the state/actions they need; the header selects the item count. Persistence restores after hydration and preserves existing `simbiat-scope-cart-v1` selections. Invalid entries and extra fields are discarded, duplicate variants are merged, and storage failures leave the in-memory cart usable. Local controls continue to use React state.

The sample review API reads explicit variant prices and fixed sample stock. It creates no orders or reservations, and shipping, tax, and final totals remain uncalculated. The owner preview uses separate component-memory fixtures. The reusable order rules require a transactional persistence adapter and verified payment integration before production use.

## Screens

| Route                             | Purpose                                                                                      |
| --------------------------------- | -------------------------------------------------------------------------------------------- |
| `/`                               | Business introduction, categories, featured products, sourcing, recipes, journal, newsletter |
| `/shop`                           | Local category filtering, search, sorting, and product grid                                  |
| `/shop/[slug]`                    | Gallery placeholders, variants, quantity, purchase actions, details, related content         |
| `/cart`                           | Editable selections and estimated summary                                                    |
| `/checkout`                       | Guest contact/shipping layout, delivery placeholder, payment provider explanation            |
| `/order-confirmation`             | Explicitly labeled sample order and next steps                                               |
| `/recipes`                        | Searchable/filterable recipe collection                                                      |
| `/recipes/[slug]`                 | Ingredients, instructions, related products and recipes                                      |
| `/blog`                           | Separate journal index, featured story, search, and categories                               |
| `/blog/[slug]`                    | Editorial article, product CTA, and related stories                                          |
| `/about`                          | Client-approved facts and clearly marked draft story copy                                    |
| `/contact`                        | Mock contact form, business channel placeholders, FAQ                                        |
| `/search`                         | Local search across products, recipes, and articles                                          |
| `/scope`                          | Full project scope presentation and accessible questions modal                               |
| `/prototype`                      | Screen directory and presentation shortcut                                                   |
| `/shipping`, `/privacy`, `/terms` | Policy layout placeholders; not approved legal documents                                     |

All 15 products, six recipes, and five articles have working detail pages. Unknown slugs return 404. Every page carries the global prototype indicator.

## Screenshots and checks

### PDF attachments

- **[Pantry Content & Care proposal](output/pdf/Iya-Yusufs-Pantry-Social-Media-Proposal.pdf)** - six-page visual remote offer draft, revised 27 October 2026: US$500/month with a 30-day paid pilot. Includes 8 short video edits, 4 image posts and 8 reused Story frames; the 12 social originals appear in 20 feed placements across Instagram/TikTok, plus Stories. Also includes SEO and publishing for two supplied/existing news/blog drafts up to 800 words each, plus one hour of routine website checks/minor fixes monthly. Article writing, major site work, emergency support and provider fees are separate. Includes guided recording, setup, approvals and reporting. Pantry photos, three labeled post concepts and five clickable Aco Daily/TASFRL published video previews illustrate the offer. Public media previews are not profile screenshots; actual platform captures remain pending. Personal creator material and website screenshots remain removed. In-person capture is excluded. See the [text review copy](docs/simbiat-social-media-proposal.md), [unsent email](docs/simbiat-social-media-proposal-email.md), [offer research](docs/simbiat-social-media-offer-research.md) and [internal pricing/reference notes](docs/simbiat-social-media-proposal-notes.md). Regenerate with `python scripts/export-social-media-proposal.py`. Validate total workload/costs during the pilot; client agreement, usable material and website readiness remain kickoff conditions.

- **[Website development proposal](artifacts/pdf/Simbiat-Website-Proposal.pdf)** — current two-page proposal with the updated US$500 build fee, two US$250 payments via Wise, launch scope, timing, and support. Work begins on receipt of the deposit; separate running costs will be confirmed before purchasing services. Use the [payment email](docs/simbiat-proposal-email.md) to share the updated proposal and bank details. Edit [the proposal source](docs/simbiat-website-proposal.html) and regenerate with `node scripts/export-proposal-pdf.mjs`. The earlier estimates below are historical references, not the current offer.

- **[Initial website estimate](artifacts/pdf/Simbiat-Initial-Website-Estimate.pdf)** — three A4 pages covering the proposed build range, scope assumptions, payment milestones, support, and running costs. Pricing and platform choices are provisional. See the [email draft](docs/simbiat-estimate-email.md) and [internal calculation notes](docs/simbiat-estimate-working-notes.md). Edit [the estimate source](docs/simbiat-initial-estimate.html) and regenerate with `node scripts/export-estimate-pdf.mjs`.

- **[Proposed written scope](artifacts/pdf/Simbiat-Proposed-Website-Scope.pdf)** — seven portrait A4 pages with Zulzidan branding and the meeting clarifications. Covers deliverables, exclusions, security, maintenance, budget, payment, timing, and open decisions. This is a draft for review; pricing and commercial terms remain unagreed.

Edit [the written scope source](docs/simbiat-proposed-scope.html) and regenerate it with `npm run export:scope`. The exporter checks page overflow and saves the PDF, a portable HTML companion, and layout proofs in `artifacts/pdf/`.

- **[Visual prototype overview](artifacts/pdf/Simbiat-Visual-Prototype.pdf)** — 23 landscape A4 pages (approximately 2.6 MB). Recommended alongside the written scope: cover, clickable screen index, opening views of all 18 proposed screens, payment detail, and six mobile previews.
- **[Complete screen reference](artifacts/pdf/Simbiat-Prototype-Complete-Reference.pdf)** — 68 landscape A4 pages (approximately 2.3 MB). Includes every desktop screenshot from top to bottom, split into readable continuations with a small overlap.

Both documents carry prototype notices and page numbers. The overview contains excerpts; the complete reference contains the full desktop layouts. These PDFs are visual attachments, not interactive storefronts or approved scope agreements.

Regenerate PDFs from the existing reviewed screenshots:

```bash
npm run export:pdf
```

After changing the interface, refresh screenshots first:

```bash
npm run screenshots
npm run export:pdf
```

The exporter runs locally with Playwright Chromium and requires no running website when existing screenshots are available. PDFs are saved to `artifacts/pdf/`; generated files are ignored by Git. Page totals can change as screenshot lengths change.

### Screenshot gallery and validation

Full-page screenshots are available in `artifacts/screenshots/desktop` (1440 px) and `artifacts/screenshots/mobile` (390 px). Open `artifacts/screenshots/index.html` for an offline gallery after generating screenshots.

```bash
npx playwright install chromium
npm run screenshots
```

This builds the application, starts a local test server on port 3100, checks the presentation screens, and generates the screenshots and gallery. Generated artifacts are ignored by Git.

```bash
npm run lint
npm run type-check
npm run format:check
npm run build
npm test
```

Browser tests run against a production build; run `npm run build` after code changes before `npm test`. Checks cover desktop/mobile layouts, horizontal overflow, browser console/runtime errors, automated accessibility checks, mock forms, variants, cart math and persistence, checkout, search/filtering, navigation, and modal keyboard behavior. Automated accessibility checks do not replace a complete human accessibility audit.

## Edit the prototype

| Location                       | Edit here                                                                      |
| ------------------------------ | ------------------------------------------------------------------------------ |
| `data/products.ts`             | Sample names, prices, sizes, dietary labels, descriptions, related recipes     |
| `data/categories.ts`           | Five editable example categories                                               |
| `data/recipes.ts`              | Sample cooking content and product relationships                               |
| `data/posts.ts`                | Sample articles, dates, categories, product CTAs                               |
| `data/scope.ts`                | Proposed capabilities, open questions, materials, exclusions, screen directory |
| `components/`                  | Shared cards, navigation, forms, scope, cart, and checkout UI                  |
| `components/ui/button.tsx`     | Locally owned shadcn/ui button with Radix Slot and CVA                         |
| `lib/cart-store.ts`            | Zustand cart factory, selectors, validation, and session persistence           |
| `data/product-variants.json`   | Explicit sample variant IDs and prices in cents                                |
| `lib/commerce/`                | Catalogue validation, order/stock transitions, and isolated sample fixtures    |
| `app/api/cart/review/`         | Server-side sample cart review; no payments or reservations                    |
| `components/owner-preview.tsx` | Interactive sample owner workspace                                             |
| `styles/prototype.css`         | Shared component layouts using brand color variables                           |
| `styles/brand.css`             | Brand palette, typography, component styling, and responsive refinements       |
| `data/brand-assets.ts`         | Client photography references and explicit product/editorial image mappings    |
| `app/`                         | App Router screens and metadata                                                |

The project uses Next.js App Router, TypeScript, Tailwind CSS v4, the manually installed shadcn/ui component pattern, Radix Dialog/Slot, Lucide icons, and Sonner notices. Components are locally owned and editable; see the [shadcn manual installation guide](https://ui.shadcn.com/docs/installation/manual).

## Assumptions for review

- Guest checkout is the default. Customer accounts remain an open decision.
- Products, categories, pricing, stock, dietary labels, variants, and editorial content are illustrative. Recipe quantities and preparation instructions require review before publication.
- Sample variant prices are now explicit integer-cent records, initially copied from the prototype's example prices. They are not approved commercial prices; no runtime size multiplier sets a variant's price.
- Shipping and tax are **not** calculated. Estimated totals show the sample merchandise subtotal and explicitly exclude them.
- Logo, palette, photography, policies, contact details, prices, and final wording come from the client.
- Production payment, hosting, CMS, authentication, and analytics choices remain unconfirmed. No final architecture, timeline, or price is implied.
- Search indexing is disabled through page metadata because this is a prototype.
