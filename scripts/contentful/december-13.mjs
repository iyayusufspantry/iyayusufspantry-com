import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { isDeepStrictEqual } from "node:util";
import { environmentPath, management } from "./management.mjs";

const request = (path, options) => management(environmentPath + path, options);
const apply = process.argv.includes("--apply");
assert.ok(process.argv.slice(2).every((arg) => arg === "--apply"));

const weights = {
  "classic-chin-chin": 9.5,
  kulikuli: 6.5,
  "lightly-salted-roasted-groundnut": 11.5,
  donkwa: 10,
};
const returnSections = [
  {
    id: "pantry-shipping-merchandise-returns",
    heading: "Merchandise returns",
    text: "Return merchandise within 10 days of delivery. You pay return shipping unless the item is defective. We inspect the returned item to confirm it is unused before issuing a refund.",
  },
  {
    id: "pantry-shipping-food-returns",
    heading: "Food returns",
    text: "Send unopened food back within 5 days of delivery. You pay for the return label. We cover the return label if the item was damaged in shipping or arrived with a shipping-related defect.",
  },
  {
    id: "pantry-shipping-merchandise-replacements",
    heading: "Merchandise replacements",
    text: "Return the merchandise within 10 days of delivery to request a replacement. We cover return shipping and send the replacement after we receive and inspect the returned item.",
  },
  {
    id: "pantry-shipping-food-replacements",
    heading: "Food replacements",
    text: "Send the food back within 5 days of delivery to request a replacement. We cover the return label if you did not cause the issue.",
  },
];

async function findOne(type, field, value) {
  const query = new URLSearchParams({
    content_type: type,
    [`fields.${field}`]: value,
  });
  const { total, items } = await request(`/entries?${query}`);
  assert.equal(total, 1, `Expected one ${type} with ${field} ${value}`);
  return items[0];
}

const [locales, shipping, terms, about, shippingLink, products] =
  await Promise.all([
    request("/locales"),
    findOne("pantryPolicy", "kind", "shipping"),
    findOne("pantryPolicy", "kind", "terms"),
    findOne("pantryPage", "source", "app/about/page.tsx"),
    findOne("pantryMenuLink", "href", "/shipping"),
    Promise.all(
      Object.keys(weights).map((slug) =>
        findOne("pantryProduct", "slug", slug),
      ),
    ),
  ]);
const locale = locales.items.find((entry) => entry.default)?.code;
assert.ok(locale, "Missing default locale");
const value = (entry, key) => entry.fields[key]?.[locale];
const getEntry = (id) => request(`/entries/${id}`);
const readLinks = (entry, field) => {
  const links = value(entry, field);
  assert.ok(Array.isArray(links), `Missing ${field} on ${entry.sys.id}`);
  return Promise.all(links.map((link) => getEntry(link.sys.id)));
};
const [shippingSections, termsSections, aboutBlocks, existing] =
  await Promise.all([
    readLinks(shipping, "sectionRefs"),
    readLinks(terms, "sectionRefs"),
    readLinks(about, "textBlocks"),
    request(
      `/entries?${new URLSearchParams({ "sys.id[in]": returnSections.map(({ id }) => id).join(",") })}`,
    ),
  ]);

function select(entries, key, expected) {
  const matches = entries.filter((entry) => value(entry, key) === expected);
  assert.equal(matches.length, 1, `Expected one matching ${expected}`);
  return matches[0];
}

const changes = [];
function update(entry, values) {
  assert.equal(
    entry.sys.version,
    entry.sys.publishedVersion + 1,
    `Preserve pending editor changes: ${entry.sys.id}`,
  );
  const fields = { ...entry.fields };
  for (const [key, next] of Object.entries(values)) {
    fields[key] = { ...fields[key], [locale]: next };
  }
  if (!isDeepStrictEqual(fields, entry.fields)) {
    changes.push({ id: entry.sys.id, entry, fields, values });
  }
}

for (const product of products) {
  const slug = value(product, "slug");
  const unit = `${weights[slug]} oz net wt. per jar`;
  assert.ok(
    ["16 oz jar", unit].includes(value(product, "unit")),
    `Unexpected jar label: ${slug}`,
  );
  update(product, { unit });
}

const welcome = select(aboutBlocks, "key", "copy-10");
const preparation = "Our team makes each snack, and I package them all myself.";
const currentWelcome = value(welcome, "text");
update(welcome, {
  text: currentWelcome.startsWith(preparation)
    ? currentWelcome
    : `${preparation} ${currentWelcome}`,
});
update(select(shippingSections, "heading", "Delivery timing"), {
  text: "We process orders within 2 days. After your order ships, delivery typically takes 3 to 6 business days.",
});
const support = select(termsSections, "heading", "Order changes and support");
const policyPointer =
  "See Shipping and returns for return deadlines and replacement details.";
const currentSupport = value(support, "text");
update(support, {
  text: currentSupport.endsWith(policyPointer)
    ? currentSupport
    : `${currentSupport} ${policyPointer}`,
});

const newLinks = [];
const sectionRefs = value(shipping, "sectionRefs");
for (const { id, heading, text } of returnSections) {
  const entry = existing.items.find((item) => item.sys.id === id);
  const values = { title: `Shipping and returns / ${heading}`, heading, text };
  const fields = Object.fromEntries(
    Object.entries(values).map(([key, next]) => [key, { [locale]: next }]),
  );
  if (entry) {
    assert.equal(entry.sys.contentType.sys.id, "pantrySection");
    assert.deepEqual(entry.fields, fields, `Preserve changed section: ${id}`);
    if (entry.sys.publishedVersion) {
      assert.equal(entry.sys.version, entry.sys.publishedVersion + 1);
    } else {
      changes.push({ id, entry, fields, values });
    }
  } else {
    changes.push({ id, fields, values, contentType: "pantrySection" });
  }
  if (!sectionRefs.some((ref) => ref.sys.id === id)) {
    newLinks.push({ sys: { type: "Link", linkType: "Entry", id } });
  }
}
update(shipping, {
  title: "Shipping and returns",
  subtitle: "Delivery times, shipping rates, returns, and replacements.",
  sectionRefs: [...sectionRefs, ...newLinks],
});
update(shippingLink, { label: "Shipping and returns" });

const folder = "artifacts/december-13";
await mkdir(folder, { recursive: true });
await writeFile(
  `${folder}/content-plan.json`,
  JSON.stringify({ locale, changes }, null, 2),
);
console.log(
  `${apply ? "Publishing" : "Previewing"} ${changes.length} Contentful entries`,
);
for (const { id, values } of changes) console.log(id, JSON.stringify(values));

if (apply && changes.length) {
  await writeFile(
    `${folder}/content-before-${Date.now()}.json`,
    JSON.stringify(
      changes.map(({ id, entry }) => ({ id, entry })),
      null,
      2,
    ),
  );
  for (const { id, entry, fields, contentType } of changes) {
    const saved =
      entry && isDeepStrictEqual(entry.fields, fields)
        ? entry
        : await request(`/entries/${id}`, {
            method: "PUT",
            version: entry?.sys.version,
            contentType,
            body: { fields },
          });
    assert.deepEqual(saved.fields, fields);
    await request(`/entries/${id}/published`, {
      method: "PUT",
      version: saved.sys.version,
    });
    const verified = await getEntry(id);
    assert.deepEqual(verified.fields, fields);
    assert.equal(verified.sys.version, verified.sys.publishedVersion + 1);
  }
  console.log(`Verified ${changes.length} published entries.`);
}
