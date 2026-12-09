# Client follow-up — intake November 3, 2026

Source: Simbiat’s email pasted in the development chat and five original JPEGs supplied in `new/`. November 3 is the intake date; the pasted email has no independently verified sent date. No email was sent.

## Confirmed requests and launch position

- Add the existing Google search icon/link to **Nigerian dates** in the Tiger Nut Drink ingredient list.
- Show the supplied merch photos. T-shirt sizes are **Medium, Large, Extra-large, XX-large**. Two designs and three views of one cap are supplied; these are three items, not five different products.
- Simbiat thanks Zul for the mailbox. This does not verify incoming/reply tests or handover; the previously recorded first-year courtesy remains unchanged.
- Simbiat explicitly states that the business has **no active Texas sales-tax permit and no registrations in other states**. This resolves the earlier unknown registration position; do not ask whether she already has those permits again. She asks whether registration is required. The IRS EIN and LLC paperwork do not establish state sales-tax registration.
- No merch prices, stock counts, cap size/fit specification, or permission to invent them was supplied. Publish photographic previews; purchasable variants await those facts. Existing food inventory and checkout gates are preserved.

## Implementation and photo mapping

`IngredientLinks` now matches the full phrase Nigerian dates and uses the same accessible Google-search link and search icon as the other ingredients. Text, allergens and the existing CMS product correction are preserved.

The existing Merch destination remains `/shop?category=merch`. It shows three searchable CMS previews with full-image galleries, enlargement, confirmed shirt sizes and coming-soon wording. Prices and stock are absent, and there are no purchase actions for these previews. Name sorting remains available; price sorting is hidden when the category has no sale products. Ordinary product browsing remains intact.

| Source | Item / view |
| --- | --- |
| `new/1793650610442blob.jpg` | Cream “I Rock with Iya Yusuf’s Pantry” T-shirt |
| `new/1793650687904blob.jpg` | Orange “My Roots Have Flavor” T-shirt |
| `new/1793650782280blob.jpg` | Olive-green Pantry People cap, front |
| `new/1793650791867blob.jpg` | Cap side with Iya Yusuf’s Pantry embroidery |
| `new/1793650801094blob.jpg` | Cap opposite side with Since March 2024 embroidery |

All five originals were visually inspected and uploaded without image edits. Contentful now has a `pantryMerchPreview` model with ordinary name, slug, description, confirmed sizes, photo references and sort-order fields. Three entries and five assets are published. These entries do not create commerce products, variants, prices or stock. Unpublishing a preview removes it; unpublished photos are not restored from local fixtures. If an item becomes purchasable later, create its confirmed product/variants and retire its preview to avoid duplicate listings.

`scripts/contentful/november-3.mjs` previews by default and applies only with `--apply`. It checks existing drafts and exact values, uses version checks, saves ignored backups, and preserves all pre-existing entries/assets/models. The first run published the shirts and stopped before publishing the cap because Contentful omits an empty optional array. Corrected the expected cap representation, verified that exact newly created version-1 draft, and resumed publication. A subsequent preview reports no changes. No prior editor draft was overwritten.

## Sales-tax response — checked November 3, 2026

- The [Texas Comptroller permit FAQ](https://comptroller.texas.gov/taxes/sales/faq/permit.php) describes permit requirements for businesses engaged in Texas, the application route, no permit fee (with a possible security bond), and ongoing filing obligations including periods with no taxable sales. Based on the known Texas business location and planned taxable merch sales, a Texas permit is generally required before those sales. The remote-seller $500,000 safe harbor is not a blanket exemption for a business physically based in Texas.
- The [Texas grocery publication](https://comptroller.texas.gov/taxes/publications/96-280.php) distinguishes exempt groceries from taxable clothing and certain edible items. No blanket food exemption or per-SKU tax determination has been invented.
- [Streamlined Sales Tax’s remote-seller guidance](https://www.streamlinedsalestax.org/for-businesses/remote-seller-faqs/remote-seller-state-guidance) explains physical presence and state-specific economic nexus. Nationwide shipping alone does not require automatic registration in every state. No individual-state threshold table was adopted as an up-to-date determination of this business’s obligations.
- The [unsent reply](simbiat-november-3-reply.md) asks for merch commercial details and directs Simbiat to the Comptroller or a qualified sales-tax adviser for registration/product treatment. Configure Stripe only from confirmed active registrations and classification instructions. Public checkout remains in test mode; no tax registration or live-sales activation was performed.

## Validation and publication

Production build and TypeScript passed. Eight selected desktop/mobile checks passed for the new preview mapping and isolation from sale products, all three merch items, shirt sizes, cap views/enlargement, loaded photos, query/no-results behavior, accessibility, mobile width, the homepage Merch destination, and Nigerian dates/search/allergen text. The first run encountered a cached two-item CMS response while cap publication propagated; the next complete run passed. Visual review found preview CSS nested in the mobile media query; moved it to the shared layer and rebuilt before the successful full run.

**The changes are deployed and verified at [the public Merch page](https://www.iyayusufspantry.com/shop?category=merch).** At the user’s direction, switched GitHub CLI authentication to the existing `iyayusufspantry` account, verified repository admin access, configured this repository’s commit identity to that account’s verified GitHub login/ID and noreply address, and pushed `master` to the existing `main` remote. No global Git identity or commit history was rewritten. Vercel reports successful deployment `HPXboK7qPAERB7hCRdahcHQvs7JM` for application commit `d4c52e5`. The push also includes the previously uncommitted live-checkout preparation already deployed October 31, preserving its test-mode launch gates, and the existing local prototype-badge removal commit. The 29 payment, operation and email tests passed again before pushing.

All **six public desktop/mobile browser checks** passed after deployment: merch photos, shirt sizes, cap galleries/enlargement, searching, accessibility, the homepage Merch destination, and the Nigerian dates link with unchanged ingredient/allergen text. Public merch, Tiger Nut Drink and checkout return 200; checkout retains test-mode wording, and anonymous `/api/owner` returns 401. Public screenshots and sanitized probes are saved under ignored `artifacts/client-feedback-2026-11-03/`.

The direct Vercel CLI attempt initially returned Not authorized for `muhzulzidan`; the unused device-login wait was cancelled after the user chose GitHub deployment. Git’s DNS lookup for github.com failed twice while Windows DNS resolved the host; the successful push used the observed address through a single-command `http.curloptResolve`, preserving HTTPS certificate checks and leaving persistent DNS/Git network settings unchanged. No alternate project, production environment-variable change, live-sales activation, paid transaction, or email send occurred.

## Merch layout refinement after screenshot feedback

The user’s desktop screenshot showed oversized photos and a cap gallery whose playback controls displaced its image and title. Revised the Merch category to use one relevant page heading, a centered collection limited to 1,200 pixels, equal 300-pixel image frames, bordered cards and aligned titles/descriptions. The compact gallery keeps all supplied photos visible in full, places cap thumbnails within the image area with reserved space, uses a small zoom icon, and leaves the preview still until the visitor selects a view. The enlarged viewer retains zoom, keyboard dismissal and photo navigation. Existing product-detail galleries retain autoplay and their original controls.

The compact images request sizes appropriate for their actual card/thumbnail widths. A first wide-screen check encountered an upstream image-fetch timeout and passed on rerun. Visual QA also found a mobile media rule stretching the zoom label; fixed its dimensions and tightened mobile spacing before the final successful run. The final production build/TypeScript, formatting and whitespace checks pass, as do **15 desktop, 2,560-pixel-wide and mobile browser checks** covering image/title alignment, bounded images/zoom icons, complete photos, sizes, cap selection/enlargement, accessibility, searching, the homepage destination and existing product-gallery behavior. All three layouts were visually inspected. No commerce settings or CMS product values changed.

## Pending request to enable merch ordering

The user subsequently requested that merch be available to order. Rechecked live Contentful: there are still three preview entries, **zero merch sale products and zero merch variants**, with no merch-specific prices, size allocations or cap-size specification. The earlier general starting-stock instruction is **50 per product**, recorded with the October 22 food catalogue; its application to the newly supplied merch is not confirmed. Asked for the missing commercial details; no price or stock value was invented.

Prepared local card controls that use actual published merch products/active variants for price, size selection, product links and Add to bag. The Merch collection merges sale products and previews by slug, preserving the compact layout and avoiding duplicate listings. Products without a sale variant retain their preview. Build/TypeScript and the three desktop/wide/mobile preview checks pass. The new purchase controls have not been exercised with a real merch catalogue because those products and variants do not yet exist. These changes are **local and not published** pending the requested details; no CMS product, variant, stock, checkout-mode or tax-setting mutation has been made. The existing public checkout remains in test mode.

### November 4 correspondence recheck and reply correction

At the user’s request, rechecked the saved October 5 archive (90 messages) and subsequent saved client correspondence, including the October 22 stock instruction, October 24 food-variant allocations and the latest supplied merch email. No merch price or shirt-size stock allocation was located in those available records. The live `zulzdn@gmail.com` mailbox connection is configured but Gmail rejects its saved authentication with Invalid credentials; both the connector and its configured read-only client failed. This is a coverage limit, not proof that no later email contains those details. No mailbox state or credentials were changed.

Updated the [unsent client draft](simbiat-november-3-reply.md) to acknowledge the earlier **50 per product**, ask whether it applies to each new T-shirt design and the cap, and request the split across the already confirmed sizes, prices and cap sizing. It no longer asks for starting quantities without acknowledging her earlier instruction. No email was sent.

### November 4 starting quantities applied

The user explicitly directed that the merch products be set to **50 each**. This resolves the earlier uncertainty about applying the general stock instruction to the new merch. Saved **three actual `pantryProduct` drafts in Contentful**, each with `startingQuantity: 50`, linked to the Merch category and the existing approved photos and descriptions. Total planned starting stock is **150 units**: 50 cream shirts, 50 orange shirts, 50 caps. A new optional integer field, “Starting stock (total across sizes),” records the total without inventing a size split or a price. Existing published products and fields are preserved.

The three drafts use IDs `pantry-product-4cbf867e443769d6d1eb782f`, `pantry-product-a11422e87ad314637f2a390a`, and `pantry-product-4685959fad7a4d2e29a42bd7`. `scripts/contentful/merch-stock.mjs` previews by default and applies with `--apply`, using version checks and ignored backups. Verified each saved draft has quantity 50 and no publication; a second preview reports no changes. The [merch stock record](starting-stock-merch-2026-11-04.json) records the totals and pending size allocations. These totals are draft preparation, not live sellable variant inventory: operational stock and paid checkout remain unchanged until prices and allocations are provided.

The initial commentary proposed splitting across sizes; the implementation deliberately preserves only the confirmed total. No shirt-size quantity was guessed. Updated the unsent client draft to confirm that 50 per design/cap has been recorded and ask only for prices, the shirt-size allocation and cap fit. No email was sent.
