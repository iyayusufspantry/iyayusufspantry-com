import { CommerceError } from "../commerce/catalog";

type ProductTax =
  | { code: string; category: string; review?: never }
  | { code?: never; category?: never; review: string };

// Exact identifiers/categories checked against Stripe's Tax Codes API.
// Initial product review: docs/sales-tax-setup-review-2026-11-14.md.
// Keep this server-side. A new/changed product needs review; there is no preset fallback.
export const productTax: Readonly<Record<string, ProductTax>> = {
  "i-rock-with-iya-yusufs-pantry-shirt": {
    code: "txcd_30011000",
    category: "Clothing & Footwear",
  },
  "my-roots-have-flavor-shirt": {
    code: "txcd_30011000",
    category: "Clothing & Footwear",
  },
  "pantry-people-cap": { code: "txcd_30060006", category: "Hats" },
  "palm-oil": { code: "txcd_40020002", category: "Edible Oils" },
  "ground-pepper": { code: "txcd_40020007", category: "Seasonings" },
  "suya-spice": { code: "txcd_40020007", category: "Seasonings" },
  "pepper-soup-spice": { code: "txcd_40020007", category: "Seasonings" },
  "white-garri": {
    code: "txcd_40040000",
    category: "Food for Non-Immediate Consumption",
  },
  "yam-flour": {
    code: "txcd_40040000",
    category: "Food for Non-Immediate Consumption",
  },
  "honey-beans": { code: "txcd_40040019", category: "Vegetables" },
  "tiger-nuts": { code: "txcd_40040019", category: "Vegetables" },
  "ground-egusi": {
    code: "txcd_40040000",
    category: "Food for Non-Immediate Consumption",
  },
  ogbono: {
    code: "txcd_40040000",
    category: "Food for Non-Immediate Consumption",
  },
  "dried-hibiscus": {
    code: "txcd_40040000",
    category: "Food for Non-Immediate Consumption",
  },
  "nigerian-dates": {
    code: "txcd_40400005",
    category: "Dried Fruit - Unsweetened",
  },
  "dried-crayfish": {
    code: "txcd_40040000",
    category: "Food for Non-Immediate Consumption",
  },
  "smoked-catfish": {
    code: "txcd_40040000",
    category: "Food for Non-Immediate Consumption",
  },
  "coconut-candy-crunch": { code: "txcd_40100001", category: "Candy" },
  "zobo-drink": {
    code: "txcd_41040003",
    category: "Bottled Tea - Non-Carbonated - Sweetened",
  },
  "tiger-nut-drink": {
    code: "txcd_41040008",
    category: "Non-Carbonated Soft Drinks - 0% Fruit or Vegetable juice",
  },
  "classic-chin-chin": {
    review:
      "The 9.5 oz jar contains four servings. Confirm Texas bakery-item or prepared-food treatment for the pantry's fried dough.",
  },
  donkwa: {
    review:
      "The 10 oz jar contains four servings. Confirm Texas treatment of the pantry's cornmeal and peanut bites under the prepared-food rule.",
  },
  kulikuli: {
    review:
      "The 6.5 oz jar contains four servings. Confirm Texas treatment of the pantry's seasoned ground-peanut snack under the prepared-food rule.",
  },
  "lightly-salted-roasted-groundnut": {
    review:
      "The 11.5 oz jar contains four servings. Confirm the snack-item treatment applies when the pantry roasts and salts the peanuts itself.",
  },
};

export function productTaxCode(slug: string): string {
  const entry = Object.hasOwn(productTax, slug) ? productTax[slug] : undefined;
  if (!entry?.code)
    throw new CommerceError(
      "TAX_REVIEW_REQUIRED",
      "An item is awaiting tax setup. Please contact the shop before ordering.",
    );
  return entry.code;
}
