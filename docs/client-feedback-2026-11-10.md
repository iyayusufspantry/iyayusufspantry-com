# Client follow-up — intake November 10, 2026

Source: Simbiat's email pasted in the development chat, with the earlier correspondence quoted below it. November 10 is the intake date; the latest email's sent date is unverified.

## Confirmed details

- **12 per T-shirt design and 12 caps**, confirmed by the user in chat. This supersedes the November 4 instruction of 50 per product: 36 total units across three products.
- Both T-shirt designs cost **US$25 each**. Sizes remain Medium, Large, Extra-large and XX-large. The quantity split across sizes remains pending; no equal split is inferred.
- Caps cost **US$35 each** and come in **one adjustable size**.
- Simbiat reports submitting her Texas sales-tax permit application and awaiting approval. This supersedes the earlier application status; it does not establish an active permit. No other-state registration or food/drink tax classification was supplied.

## Implementation

The [current stock intake](starting-stock-merch-2026-11-10.json) supersedes the [November 4 record](starting-stock-merch-2026-11-04.json), which remains historical. Product draft totals become 12 each, with existing CMS display prices of $25/$35 and the cap's confirmed size. Shirt sizes and all approved photos are preserved. Product drafts remain unpublished; no shirt-size allocation or sale variant is created and no operational stock is reset.

Published merch previews gain an optional confirmed display-price field and the cap's size label. The storefront maps and displays these prices without creating purchase actions. Existing local sale controls remain dependent on actual published products and active variants. Public checkout's test-mode gate and Stripe tax settings are unchanged.

`scripts/contentful/merch-details-2026-11-10.mjs` previews by default and applies with `--apply`. It checks the known previous quantities, existing prices, size labels, clean published previews and absence of sale variants; saves ignored backups; uses CMS versions; and verifies each changed entry. Its scope is three unpublished product drafts and three published display previews, plus one optional preview-model field.

The [new unsent reply](simbiat-november-10-reply.md) acknowledges the confirmed prices, quantities, cap fit and pending permit, and asks only for the remaining shirt-size breakdown. No email was sent. The November 3 reply is historical correspondence and should not be reused as the current draft.

## Verification

Applied and verified all six CMS entry updates and the optional preview price field. A second preview reports no changes. All three product entries remain unpublished with quantity 12 and display prices $25/$25/$35; the three display previews are published with the confirmed prices and cap size. Ignored backups, plan and verification are under `artifacts/merch-details-2026-11-10/`.

Production build and TypeScript passed, as did focused ESLint, formatting and whitespace checks. All four focused Playwright checks passed across desktop/mobile: published preview price mapping, rejection of invalid display prices, isolation from sale products/variants, $25/$35 display, adjustable cap size, existing shirt sizes, complete photos, cap galleries/enlargement, search, accessibility and mobile width. Desktop and mobile screenshots were visually inspected.

The storefront changes are **deployed** at [the public Merch page](https://www.iyayusufspantry.com/shop?category=merch). At the user's request, committed the merch source, tests and intake records as `9ec29cb18c90231054b22ed26278e357ebef1b7f` and pushed the existing `master` branch through the project GitHub account. Vercel reports successful deployment [5Yspcx667QeL68bitNqJFXd8DEWh](https://vercel.com/iyayusufspantry/iyayusufspantry-com/5Yspcx667QeL68bitNqJFXd8DEWh). Authentication was scoped to the push process; the user's global active GitHub account was preserved. Unrelated social-proposal and older correspondence changes were not included in the commit.

All **six live browser checks** passed across desktop, mobile and 2,560-pixel-wide screens: prices, shirt sizes, adjustable cap size, cap views/enlargement, search, accessibility, card alignment and the homepage Merch destination. Additional read-only visual checks passed at 320, 390, 768, 1,440 and 2,560 pixels: all page images including both logos loaded and no horizontal overflow occurred. Full-page production screenshots at 390/1,440/2,560 pixels were visually inspected. Public checkout returned 200 and retained sandbox-only wording; anonymous `/api/owner` returned 401. Evidence is saved under ignored `artifacts/merch-details-2026-11-10/`.

The first production test configuration encountered a module-import mismatch; using a standalone ignored configuration resolved it. The visual probe initially looked for the literal words "test mode" while the page correctly says "Sandbox only"; corrected the probe to assert the actual wording and reran successfully. No application fix was necessary.

No operational stock, live-checkout gate, Stripe tax settings or other products were changed. No email was sent.
