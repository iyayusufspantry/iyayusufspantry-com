# Merchandise size allocation — November 11, 2026

Current status: **published** at the [live Merch page](https://www.iyayusufspantry.com/shop?category=merch) after the user's subsequent "deploy it" instruction. The original draft-only implementation below is historical; see the publication update at the end.

Simbiat's latest pasted reply says "12 shirts each" in response to the request for a size breakdown. The developer user accepted the interpretation of 12 per size for each design and instructed "do that then". This is a user-authorized interpretation, not a more detailed statement from Simbiat. The email's sent date is unverified; November 11 is the intake date.

- I Rock with Iya Yusuf's Pantry: 12 Medium, 12 Large, 12 Extra-large and 12 XX-large; 48 shirts at $25 each.
- My Roots Have Flavor: the same size quantities; 48 shirts at $25 each.
- Pantry People Cap: 12 in one adjustable size at $35 each.
- Total: 96 shirts plus 12 caps, 108 units.

The [current intake](starting-stock-merch-2026-11-11.json) supersedes the November 10 quantity interpretation and resolves the pending shirt-size allocation. Earlier intake and correspondence files remain historical. The November 10 draft's request for size allocation is no longer current.

## Applied changes

Updated the three Contentful product drafts with totals of 48, 48 and 12 and linked nine new variant drafts with the existing size labels and confirmed prices. Existing photographs, copy and public display previews were preserved. The variants use the catalog's existing `slug:size:Standard` identity convention.

Inserted nine initial stock rows, each with 12 on hand and zero reserved, into `simbiat_checkout_live.stock`, with a source-linked audit row for each insertion. The read-only preflight found no existing merch stock or variants. Inserts use `ON CONFLICT DO NOTHING`; the script never resets stock. Existing products, orders and sandbox inventory were not changed.

The sale products and variants remain unpublished, so these quantities are prepared for launch rather than available for public ordering. No payment, Stripe configuration, tax setting, checkout mode, application deployment or email send was performed. Simbiat's Texas permit is still reported as pending approval.

## Verification

`node scripts/contentful/merch-allocation-2026-11-11.mjs` previews the exact changes; `--apply` applies them after validation and an ignored backup. The apply run read back all 12 CMS entries, checked exact fields and unpublished status, and verified all nine live stock rows in a transaction: 108 on hand, zero reserved. A subsequent preview reports zero CMS changes and zero new stock rows. Focused ESLint and whitespace checks passed. No storefront source changed, so a site rebuild or deployment is unnecessary.

Backups, plan and verification evidence are under ignored `artifacts/merch-allocation-2026-11-11/`.

## Publication update

At the user's explicit request, `scripts/contentful/merch-publish-2026-11-11.mjs --apply` marked the supplied merchandise catalog content approved and published all three products and nine variants. It checked the exact size labels, prices, product links, and existing live inventory first, saved a backup, published variants before their products, and read back all 12 entries to verify the exact fields and clean published state. A subsequent preview reports zero entries remaining to publish. Focused ESLint passed.

This uses the existing application's merchandise ordering controls and Contentful cache refresh; no new source build or Vercel deployment was needed. The stock rows remain unchanged at 12 each (108 units total); no order or payment was created. Published display previews and photos remain intact. Public checkout stays sandbox-only pending tax readiness.

Publication evidence and live browser checks are saved under ignored `artifacts/merch-publish-2026-11-11/`.

Live Playwright checks passed at 1440px and 390px: three merchandise cards, all nine selectable variants, $25/$35 prices, adding one of each variant to the bag (nine lines, $235 subtotal), all three product detail pages, shirt size selection, and sandbox-only checkout. No horizontal overflow occurred. Desktop and mobile screenshots were visually reviewed. The checks stopped before payment or order creation.
