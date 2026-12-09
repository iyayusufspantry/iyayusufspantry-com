// Publish the user-authorized merchandise allocation without changing checkout mode.
import assert from "node:assert/strict";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { setDefaultResultOrder } from "node:dns";
import { isDeepStrictEqual } from "node:util";
import { Pool } from "pg";
import { management, environmentPath } from "./management.mjs";
import { id } from "./export.mjs";

setDefaultResultOrder("ipv4first");
const request = (path, options) => management(environmentPath + path, options);
const intake = JSON.parse(
  await readFile("docs/starting-stock-merch-2026-11-11.json", "utf8"),
);
const [locales, products, variants] = await Promise.all([
  request("/locales"),
  request("/entries?content_type=pantryProduct&limit=1000"),
  request("/entries?content_type=pantryVariant&limit=1000"),
]);
const locale = locales.items.find((l) => l.default)?.code;
assert.ok(locale);
assert.equal(products.total, products.items.length);
assert.equal(variants.total, variants.items.length);
assert.deepEqual(
  intake.products.map((p) => p.slug),
  [
    "i-rock-with-iya-yusufs-pantry-shirt",
    "my-roots-have-flavor-shirt",
    "pantry-people-cap",
  ],
);
const link = (entryId) => ({
  sys: { type: "Link", linkType: "Entry", id: entryId },
});
const changes = [];
const variantIds = [];
for (const p of intake.products) {
  assert.equal(p.quantityPerSize, 12);
  const shirt = p.slug.endsWith("-shirt");
  assert.equal(p.priceCents, shirt ? 2500 : 3500);
  assert.deepEqual(
    p.sizes,
    shirt
      ? ["Medium", "Large", "Extra-large", "XX-large"]
      : ["One size (adjustable)"],
  );
  const matches = products.items.filter(
    (e) => e.fields.slug?.[locale] === p.slug,
  );
  assert.equal(matches.length, 1);
  const product = matches[0];
  assert.equal(product.fields.startingQuantity?.[locale], p.sizes.length * 12);
  assert.equal(product.fields.samplePrice?.[locale], p.priceCents / 100);
  assert.deepEqual(product.fields.sizes?.[locale], p.sizes);
  const refs = [];
  for (const size of p.sizes) {
    const variantId = `${p.slug}:${size}:Standard`;
    variantIds.push(variantId);
    const entryId = id("variant", variantId);
    const matches = variants.items.filter(
      (e) => e.sys.id === entryId || e.fields.variantId?.[locale] === variantId,
    );
    assert.equal(matches.length, 1);
    const entry = matches[0];
    assert.equal(entry.sys.id, entryId);
    const fields = Object.fromEntries(
      Object.entries({
        variantId,
        product: link(product.sys.id),
        size,
        dietary: "Standard",
        priceCents: p.priceCents,
        currency: "USD",
        active: true,
      }).map(([key, value]) => [key, { [locale]: value }]),
    );
    const current = structuredClone(entry.fields);
    delete current.approvalStatus;
    assert.deepEqual(current, fields);
    fields.approvalStatus = { [locale]: "approved" };
    changes.push({ entry, fields, kind: "variant" });
    refs.push(link(entryId));
  }
  assert.deepEqual(product.fields.variants?.[locale], refs);
  assert.ok(
    !variants.items.some(
      (e) =>
        e.fields.product?.[locale]?.sys.id === product.sys.id &&
        !refs.some((ref) => ref.sys.id === e.sys.id),
    ),
  );
  changes.push({
    entry: product,
    fields: { ...product.fields, approvalStatus: { [locale]: "approved" } },
    kind: "product",
  });
}
assert.equal(variantIds.length, 9);
for (const c of changes) {
  if (c.entry.sys.publishedVersion) {
    assert.equal(
      c.entry.sys.version,
      c.entry.sys.publishedVersion + 1,
      "Preserve unpublished edits",
    );
    assert.deepEqual(
      c.entry.fields,
      c.fields,
      "Preserve existing published content",
    );
  }
}
assert.ok(process.env.DATABASE_URL);
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  connectionTimeoutMillis: 10000,
  max: 1,
});
try {
  const stock = await pool.query(
    "SELECT variant_id,on_hand,reserved FROM simbiat_checkout_live.stock WHERE variant_id = ANY($1::text[]) ORDER BY variant_id",
    [variantIds],
  );
  assert.equal(stock.rowCount, 9);
  assert.ok(stock.rows.every((r) => r.on_hand === 12 && r.reserved === 0));
  const apply = process.argv.includes("--apply");
  const folder = "artifacts/merch-publish-2026-11-11";
  await mkdir(folder, { recursive: true });
  const plan = {
    mode: apply ? "apply" : "preview",
    products: 3,
    variants: 9,
    totalUnits: 108,
    entriesToPublish: changes.filter((c) => !c.entry.sys.publishedVersion)
      .length,
    stockChanged: false,
    checkoutModeChanged: false,
  };
  console.log(JSON.stringify(plan, null, 2));
  await writeFile(`${folder}/plan.json`, JSON.stringify(plan, null, 2));
  if (apply) {
    await writeFile(
      `${folder}/backup-${Date.now()}.json`,
      JSON.stringify(
        { entries: changes.map((c) => c.entry), stock: stock.rows },
        null,
        2,
      ),
    );
    // Variant entries remain invisible to the catalog until their products publish.
    for (const c of [
      ...changes.filter((c) => c.kind === "variant"),
      ...changes.filter((c) => c.kind === "product"),
    ]) {
      let saved = c.entry;
      if (!isDeepStrictEqual(saved.fields, c.fields))
        saved = await request(`/entries/${saved.sys.id}`, {
          method: "PUT",
          version: saved.sys.version,
          body: { fields: c.fields },
        });
      if (!saved.sys.publishedVersion)
        await request(`/entries/${saved.sys.id}/published`, {
          method: "PUT",
          version: saved.sys.version,
        });
    }
    const verified = [];
    for (const c of changes) {
      const saved = await request(`/entries/${c.entry.sys.id}`);
      assert.deepEqual(saved.fields, c.fields);
      assert.ok(saved.sys.publishedVersion);
      assert.equal(saved.sys.version, saved.sys.publishedVersion + 1);
      verified.push({
        id: saved.sys.id,
        kind: c.kind,
        publishedAt: saved.sys.publishedAt,
      });
    }
    await writeFile(
      `${folder}/verified.json`,
      JSON.stringify(
        { ...plan, entries: verified, stock: stock.rows },
        null,
        2,
      ),
    );
    console.log(
      "Verified all 3 products and 9 variants published. Inventory and checkout mode were preserved.",
    );
  }
} finally {
  await pool.end();
}
