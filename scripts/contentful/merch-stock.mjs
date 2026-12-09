// Record confirmed product totals in CMS drafts. Never invent prices, allocate
// shirt sizes, publish sale products, or reset operational stock.
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { setDefaultResultOrder } from "node:dns";
import { isDeepStrictEqual } from "node:util";
import { management, environmentPath } from "./management.mjs";
import { id } from "./export.mjs";

setDefaultResultOrder("ipv4first");
const request = (path, options) => management(environmentPath + path, options);
const intake = JSON.parse(
  await readFile("docs/starting-stock-merch-2026-11-04.json", "utf8"),
);
if (
  intake.products.length !== 3 ||
  new Set(intake.products.map((p) => p.slug)).size !== 3 ||
  intake.products.some((p) => p.startingQuantity !== 50) ||
  intake.totalUnits !== 150
)
  throw new Error("Expected three confirmed product totals of 50");

const [model, products, previews, categories, locales] = await Promise.all([
  request("/content_types/pantryProduct"),
  request("/entries?content_type=pantryProduct&limit=1000"),
  request("/entries?content_type=pantryMerchPreview&limit=1000"),
  request("/entries?content_type=pantryCategory&fields.slug=merch"),
  request("/locales"),
]);
if (
  products.total !== products.items.length ||
  previews.total !== previews.items.length
)
  throw new Error("Incomplete CMS inventory");
if (categories.total !== 1) throw new Error("Expected one Merch category");
const locale = locales.items.find((item) => item.default)?.code;
if (!locale) throw new Error("Missing default locale");
if (
  !model.sys.publishedVersion ||
  model.sys.version !== model.sys.publishedVersion + 1
)
  throw new Error("Preserve unpublished product model changes");
const stockField = model.fields.find(
  (field) => field.id === "startingQuantity",
);
if (
  stockField &&
  (stockField.type !== "Integer" ||
    stockField.localized ||
    stockField.required ||
    stockField.disabled ||
    stockField.omitted)
)
  throw new Error("Unexpected startingQuantity field definition");

const changes = intake.products.map((item, index) => {
  const matches = products.items.filter(
    (entry) => entry.fields.slug?.[locale] === item.slug,
  );
  const sources = previews.items.filter(
    (entry) => entry.fields.slug?.[locale] === item.slug,
  );
  if (matches.length > 1 || sources.length !== 1)
    throw new Error(`Ambiguous product: ${item.slug}`);
  const source = sources[0];
  if (
    !source.sys.publishedVersion ||
    source.sys.version !== source.sys.publishedVersion + 1
  )
    throw new Error(`Preserve preview draft: ${item.slug}`);
  if (!isDeepStrictEqual(source.fields.sizes?.[locale] ?? [], item.sizes))
    throw new Error(`Unexpected confirmed sizes: ${item.slug}`);
  const existing = matches[0];
  if (existing?.sys.publishedVersion)
    throw new Error(
      `Existing sale product requires operational stock review: ${item.slug}`,
    );
  const current = existing?.fields.startingQuantity?.[locale];
  if (current !== undefined && current !== item.startingQuantity)
    throw new Error(`Preserve changed product total: ${item.slug}`);
  const fields = existing
    ? structuredClone(existing.fields)
    : {
        name: structuredClone(source.fields.name),
        slug: structuredClone(source.fields.slug),
        description: structuredClone(source.fields.description),
        category: {
          [locale]: {
            sys: {
              type: "Link",
              linkType: "Entry",
              id: categories.items[0].sys.id,
            },
          },
        },
        unit: { [locale]: item.slug.endsWith("-shirt") ? "T-shirt" : "Cap" },
        ...(item.sizes.length ? { sizes: { [locale]: item.sizes } } : {}),
        photos: structuredClone(source.fields.photos),
        sortOrder: { [locale]: 200 + index },
      };
  fields.startingQuantity = {
    ...fields.startingQuantity,
    [locale]: item.startingQuantity,
  };
  return {
    slug: item.slug,
    entryId: existing?.sys.id ?? id("product", item.slug),
    existing,
    fields,
    changed: !existing || current !== item.startingQuantity,
  };
});

const apply = process.argv.includes("--apply");
const folder = "artifacts/merch-stock-2026-11-04";
await mkdir(folder, { recursive: true });
const plan = {
  mode: apply ? "apply" : "preview",
  addField: !stockField,
  totalUnits: intake.totalUnits,
  products: changes.map(({ slug, entryId, fields, changed }) => ({
    slug,
    entryId,
    startingQuantity: fields.startingQuantity[locale],
    changed,
    publication: "draft",
  })),
  sizeAllocations: "pending",
  operationalInventoryChanged: false,
};
await writeFile(`${folder}/plan.json`, JSON.stringify(plan, null, 2));
console.log(JSON.stringify(plan, null, 2));
if (apply && (!stockField || changes.some((item) => item.changed))) {
  await writeFile(
    `${folder}/backup-${Date.now()}.json`,
    JSON.stringify(
      { locale, model, products: changes.map((item) => item.existing) },
      null,
      2,
    ),
  );
  if (!stockField) {
    const saved = await request("/content_types/pantryProduct", {
      method: "PUT",
      version: model.sys.version,
      body: {
        name: model.name,
        description: model.description,
        displayField: model.displayField,
        fields: [
          ...model.fields,
          {
            id: "startingQuantity",
            name: "Starting stock (total across sizes)",
            type: "Integer",
            localized: false,
            required: false,
            disabled: false,
            omitted: false,
            validations: [{ range: { min: 0 } }],
          },
        ],
      },
    });
    if (
      !isDeepStrictEqual(
        saved.fields.slice(0, model.fields.length),
        model.fields,
      )
    )
      throw new Error("Unexpected model change; not publishing");
    await request("/content_types/pantryProduct/published", {
      method: "PUT",
      version: saved.sys.version,
    });
  }
  for (const item of changes) {
    if (!item.changed) continue;
    const saved = await request(`/entries/${item.entryId}`, {
      method: "PUT",
      version: item.existing?.sys.version,
      contentType: item.existing ? undefined : "pantryProduct",
      body: { fields: item.fields },
    });
    if (
      !isDeepStrictEqual(saved.fields, item.fields) ||
      saved.sys.publishedVersion
    )
      throw new Error(`Unexpected saved draft: ${item.slug}`);
  }
  const saved = await Promise.all(
    changes.map((item) => request(`/entries/${item.entryId}`)),
  );
  if (
    saved.some(
      (entry) =>
        entry.sys.publishedVersion ||
        entry.fields.startingQuantity?.[locale] !== 50,
    )
  )
    throw new Error("Product draft verification failed");
  await writeFile(
    `${folder}/verified.json`,
    JSON.stringify(
      {
        products: saved.map((entry) => ({
          id: entry.sys.id,
          slug: entry.fields.slug[locale],
          startingQuantity: entry.fields.startingQuantity[locale],
          published: false,
        })),
        totalUnits: 150,
      },
      null,
      2,
    ),
  );
  console.log(
    "Verified three Contentful product drafts with starting quantity 50 each (150 total).",
  );
}
