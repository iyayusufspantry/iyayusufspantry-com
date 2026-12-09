// Preview by default; --apply prepares draft variants and initial live stock.
// Existing inventory is never reset and sale entries are never published here.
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
const expected = [
  "i-rock-with-iya-yusufs-pantry-shirt",
  "my-roots-have-flavor-shirt",
  "pantry-people-cap",
];
assert.deepEqual(
  intake.products.map((p) => p.slug),
  expected,
);
assert.equal(intake.totalUnits, 108);
const [locales, products, variants] = await Promise.all([
  request("/locales"),
  request("/entries?content_type=pantryProduct&limit=1000"),
  request("/entries?content_type=pantryVariant&limit=1000"),
]);
assert.equal(products.total, products.items.length);
assert.equal(variants.total, variants.items.length);
const locale = locales.items.find((l) => l.default)?.code;
assert.ok(locale);
const link = (entryId) => ({
  sys: { type: "Link", linkType: "Entry", id: entryId },
});
const changes = [];
const allocations = [];
for (const p of intake.products) {
  const shirt = p.slug.endsWith("-shirt");
  assert.deepEqual(
    p.sizes,
    shirt
      ? ["Medium", "Large", "Extra-large", "XX-large"]
      : ["One size (adjustable)"],
  );
  assert.equal(p.priceCents, shirt ? 2500 : 3500);
  assert.equal(p.quantityPerSize, 12);
  assert.equal(p.startingQuantity, p.sizes.length * p.quantityPerSize);
  const matches = products.items.filter(
    (e) => e.fields.slug?.[locale] === p.slug,
  );
  assert.equal(matches.length, 1);
  const product = matches[0];
  assert.ok(
    !product.sys.publishedVersion,
    `Preserve published product: ${p.slug}`,
  );
  assert.ok(
    [12, p.startingQuantity].includes(
      product.fields.startingQuantity?.[locale],
    ),
  );
  assert.deepEqual(product.fields.sizes?.[locale], p.sizes);
  assert.equal(product.fields.samplePrice?.[locale], p.priceCents / 100);
  const refs = [];
  for (const size of p.sizes) {
    const variantId = `${p.slug}:${size}:Standard`;
    const entryId = id("variant", variantId);
    const matches = variants.items.filter(
      (e) => e.sys.id === entryId || e.fields.variantId?.[locale] === variantId,
    );
    assert.ok(matches.length <= 1);
    const existing = matches[0];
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
    if (existing) {
      assert.equal(existing.sys.id, entryId);
      assert.ok(!existing.sys.publishedVersion);
      assert.deepEqual(
        existing.fields,
        fields,
        `Preserve changed variant: ${variantId}`,
      );
    }
    changes.push({ entryId, existing, fields, contentType: "pantryVariant" });
    refs.push(link(entryId));
    allocations.push({ variantId, entryId, startingQuantity: 12 });
  }
  const linked = variants.items.filter(
    (e) => e.fields.product?.[locale]?.sys.id === product.sys.id,
  );
  assert.ok(
    linked.every((e) => refs.some((ref) => ref.sys.id === e.sys.id)),
    "Unexpected existing product variants",
  );
  assert.ok(
    !product.fields.variants ||
      isDeepStrictEqual(product.fields.variants[locale], refs),
    "Preserve existing variant links",
  );
  const fields = structuredClone(product.fields);
  fields.startingQuantity = {
    ...fields.startingQuantity,
    [locale]: p.startingQuantity,
  };
  fields.variants = { [locale]: refs };
  changes.push({
    entryId: product.sys.id,
    existing: product,
    fields,
    contentType: "pantryProduct",
  });
}
assert.equal(allocations.length, 9);
assert.equal(
  allocations.reduce((sum, a) => sum + a.startingQuantity, 0),
  intake.totalUnits,
);
assert.ok(process.env.DATABASE_URL, "Database configuration missing");
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  connectionTimeoutMillis: 10000,
  max: 1,
});
const apply = process.argv.includes("--apply");
const folder = "artifacts/merch-allocation-2026-11-11";
await mkdir(folder, { recursive: true });
try {
  const stock = await pool.query(
    "SELECT variant_id,on_hand,reserved FROM simbiat_checkout_live.stock WHERE variant_id = ANY($1::text[]) ORDER BY variant_id",
    [allocations.map((a) => a.variantId)],
  );
  // Reruns may verify existing rows, but never replenish consumed/reserved stock.
  for (const row of stock.rows) {
    assert.equal(row.on_hand, 12, `Preserve changed stock: ${row.variant_id}`);
    assert.equal(row.reserved, 0, `Preserve reserved stock: ${row.variant_id}`);
  }
  const plan = {
    mode: apply ? "apply" : "preview",
    products: intake.products,
    allocations,
    cmsChanges: changes.filter(
      (c) => !isDeepStrictEqual(c.fields, c.existing?.fields),
    ).length,
    newStockRows: allocations.length - stock.rowCount,
    totalUnits: 108,
    publication: "draft",
    liveCheckoutEnabled: false,
  };
  await writeFile(`${folder}/plan.json`, JSON.stringify(plan, null, 2));
  console.log(JSON.stringify(plan, null, 2));
  if (apply) {
    await writeFile(
      `${folder}/backup-${Date.now()}.json`,
      JSON.stringify(
        {
          entries: changes.map((c) => c.existing).filter(Boolean),
          stock: stock.rows,
        },
        null,
        2,
      ),
    );
    for (const c of changes) {
      if (isDeepStrictEqual(c.fields, c.existing?.fields)) continue;
      const saved = await request(`/entries/${c.entryId}`, {
        method: "PUT",
        version: c.existing?.sys.version,
        contentType: c.existing ? undefined : c.contentType,
        body: { fields: c.fields },
      });
      assert.deepEqual(saved.fields, c.fields);
      assert.ok(!saved.sys.publishedVersion);
    }
    for (const c of changes) {
      const saved = await request(`/entries/${c.entryId}`);
      assert.deepEqual(saved.fields, c.fields);
      assert.ok(!saved.sys.publishedVersion);
    }
    await pool.query("BEGIN");
    try {
      await pool.query("SET LOCAL lock_timeout = '10s'");
      for (const a of allocations) {
        const inserted = await pool.query(
          "INSERT INTO simbiat_checkout_live.stock(variant_id,on_hand) VALUES($1,$2) ON CONFLICT DO NOTHING RETURNING variant_id",
          [a.variantId, a.startingQuantity],
        );
        if (inserted.rowCount)
          await pool.query(
            "INSERT INTO simbiat_checkout_live.owner_audit(actor,action,reference,details) VALUES($1,$2,$3,$4::jsonb)",
            [
              "developer:user-authorized-2026-11-11",
              "starting_stock",
              a.variantId,
              JSON.stringify({
                onHand: 12,
                source: "docs/starting-stock-merch-2026-11-11.json",
              }),
            ],
          );
      }
      const saved = await pool.query(
        "SELECT variant_id,on_hand,reserved FROM simbiat_checkout_live.stock WHERE variant_id = ANY($1::text[]) ORDER BY variant_id",
        [allocations.map((a) => a.variantId)],
      );
      assert.equal(saved.rowCount, 9);
      assert.ok(saved.rows.every((r) => r.on_hand === 12 && r.reserved === 0));
      await pool.query("COMMIT");
      await writeFile(
        `${folder}/verified.json`,
        JSON.stringify({ ...plan, verifiedStock: saved.rows }, null, 2),
      );
    } catch (error) {
      await pool.query("ROLLBACK");
      throw error;
    }
    console.log(
      "Verified 3 product drafts, 9 variant drafts and 108 starting units. Sale entries remain unpublished; checkout settings unchanged.",
    );
  }
} finally {
  await pool.end();
}
