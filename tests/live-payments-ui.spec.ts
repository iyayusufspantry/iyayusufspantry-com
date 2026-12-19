import { test, expect } from "@playwright/test";

test("storefront navigation and page copy are ready for customers", async ({
  page,
}) => {
  await page.goto("/");
  const footer = page.locator("footer");
  await expect(footer.getByRole("link", { name: "Contact us" })).toBeVisible();
  await expect(
    footer.getByRole("link", { name: "Shipping and returns", exact: true }),
  ).toHaveAttribute("href", "/shipping");
  await expect(
    footer.locator('a[href="/scope"], a[href="/prototype"]'),
  ).toHaveCount(0);
  await expect(footer).not.toContainText(
    /work in progress|visual scope prototype/i,
  );
  await expect(
    footer.getByRole("button", { name: /placeholder/i }),
  ).toHaveCount(0);
  await expect(page.locator('meta[name="description"]')).not.toHaveAttribute(
    "content",
    /prototype|sample/i,
  );

  const menu = page.getByRole("button", { name: "Open menu" });
  if (await menu.isVisible()) {
    await menu.click();
    const navigation = page.getByRole("navigation", {
      name: "Mobile navigation",
    });
    await expect(navigation.getByRole("link", { name: "Shop" })).toBeVisible();
    await expect(navigation.locator('a[href="/prototype"]')).toHaveCount(0);
  }

  for (const [path, title] of [
    ["/checkout", "Checkout"],
    ["/shipping", "Shipping and returns"],
    ["/privacy", "Privacy notice"],
    ["/terms", "Ordering terms"],
  ]) {
    await page.goto(path);
    await expect(page).toHaveTitle(`${title} | Iya Yusuf's Pantry`);
  }

  await page.goto("/search");
  const main = page.getByRole("main");
  await expect(main).not.toContainText(/prototype|sample products/i);
  await page
    .getByRole("searchbox", { name: "Search products, recipes, and articles" })
    .fill("Pantry People Cap");
  await expect(
    main.getByRole("link", { name: "View Pantry People Cap" }),
  ).toBeVisible();

  for (const path of ["/recipes", "/blog"]) {
    await page.goto(path);
    await expect(main.getByRole("article").first()).toBeVisible();
    await expect(main).not.toContainText(
      /sample editorial content|photo coming soon/i,
    );
  }

  const missing = await page.goto("/this-pantry-page-does-not-exist");
  expect(missing?.status()).toBe(404);
  await main.getByRole("link", { name: "Browse the shop" }).click();
  await expect(page).toHaveURL(/\/shop$/);
});

test("live shopping bag shows checkout details without sample controls", async ({
  page,
}) => {
  await page.goto("/cart");
  await expect(
    page.getByRole("link", { name: "Explore products" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Load sample cart" }),
  ).toHaveCount(0);

  await page.goto("/shop/pantry-people-cap");
  await page
    .getByRole("button", { name: "Add to cart", exact: true })
    .first()
    .click();
  await page.goto("/cart");
  await expect(
    page.getByRole("link", { name: "Continue to checkout" }),
  ).toBeVisible();
  await expect(page.locator(".commerce-grid")).toContainText(
    "Shipping and any applicable tax are calculated at checkout.",
  );
  await expect(page.locator(".commerce-grid")).not.toContainText(
    /sample|prototype/i,
  );
});

test("live checkout hides test instructions, shows shipping and tax, and retains safe retries", async ({
  page,
}) => {
  await page.addInitScript(() =>
    sessionStorage.setItem(
      "simbiat-scope-cart-v1",
      JSON.stringify([
        {
          key: "classic-chin-chin:Standard:Standard",
          slug: "classic-chin-chin",
          size: "Standard",
          dietary: "Standard",
          quantity: 1,
        },
      ]),
    ),
  );
  const requests: { requestId: string; items: unknown[] }[] = [];
  await page.route("**/api/checkout/session", async (route) => {
    requests.push(route.request().postDataJSON());
    await route.fulfill({
      status: 503,
      json: { error: "Please retry with the same bag." },
    });
  });
  await page.goto("/checkout");
  await expect(
    page.getByRole("heading", { name: "Checkout", exact: true }),
  ).toBeVisible();
  await expect(page.locator(".checkout-section")).not.toContainText("4242");
  await expect(
    page.getByRole("button", { name: "Load sample cart" }),
  ).toHaveCount(0);
  await expect(page.locator(".summary-totals")).toContainText("$6.99");
  await expect(page.locator(".summary-totals")).toContainText(
    "Calculated at checkout",
  );
  const pay = page.getByRole("button", { name: "Continue to secure payment" });
  await pay.click();
  await expect(page.locator("p[role=alert]")).toContainText("same bag");
  await page.reload();
  await pay.click();
  await expect(page.locator("p[role=alert]")).toBeVisible();
  expect(requests).toHaveLength(2);
  expect(requests[0].requestId).toBe(requests[1].requestId);
  expect(Object.keys(requests[0]).sort()).toEqual(["items", "requestId"]);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: `artifacts/live-payments-playwright/checkout-${test.info().project.name}.png`,
    fullPage: true,
  });
});

test("local checkout shows the schedules and submits only the selected fulfillment details", async ({
  page,
}) => {
  await page.addInitScript(() =>
    sessionStorage.setItem(
      "simbiat-scope-cart-v1",
      JSON.stringify([
        {
          key: "classic-chin-chin:Standard:Standard",
          slug: "classic-chin-chin",
          size: "Standard",
          dietary: "Standard",
          quantity: 6,
        },
      ]),
    ),
  );
  const choices: unknown[] = [];
  await page.route("**/api/checkout/session", async (route) => {
    choices.push(route.request().postDataJSON().fulfillment);
    await route.fulfill({
      status: 503,
      json: { error: "Retry the same bag." },
    });
  });
  await page.goto("/checkout");
  const delivery = page.getByRole("radio", { name: /free local delivery/i });
  const pickup = page.getByRole("radio", { name: /free local pickup/i });
  await expect(page.getByText(/Sundays and Mondays, 10 am/)).toBeVisible();
  await expect(page.getByText(/Fridays and Saturdays, 10 am/)).toBeVisible();
  await expect(page.locator("body")).not.toContainText(
    "20 Private Example Way",
  );
  await delivery.check();
  await page.getByLabel("Recipient name").fill("Sandbox Recipient");
  await page.getByLabel("Street address").fill("123 Example Way");
  await page.getByLabel("City", { exact: true }).fill("Manvel");
  await page.getByLabel("ZIP code").fill("77579");
  const pay = page.getByRole("button", { name: "Continue to secure payment" });
  const checkoutAlert = page.locator(".checkout-section").getByRole("alert");
  await pay.click();
  await expect(checkoutAlert).toContainText("only in ZIP 77578");
  expect(choices).toHaveLength(0);
  await page.getByLabel("ZIP code").fill("77578");
  await pay.click();
  await expect(checkoutAlert).toContainText("Retry the same bag");
  await pickup.check();
  await expect(page.getByLabel("Street address")).toHaveCount(0);
  await pay.click();
  await expect(checkoutAlert).toContainText("Retry the same bag");
  expect(choices).toEqual([
    {
      method: "local-delivery",
      name: "Sandbox Recipient",
      line1: "123 Example Way",
      line2: "",
      city: "Manvel",
      zip: "77578",
    },
    { method: "pickup" },
  ]);
});

test("live confirmation displays verified full totals without sandbox wording", async ({
  page,
}) => {
  await page.route("**/api/checkout/status?*", (route) =>
    route.fulfill({
      json: {
        status: "paid",
        reference: "ui-only-reference",
        totalCents: 2478,
      },
    }),
  );
  await page.goto("/order-confirmation?session_id=cs_live_uiOnlyExample12345");
  await expect(
    page.getByRole("heading", { name: "Payment confirmed", exact: true }),
  ).toBeVisible();
  await expect(page.locator(".confirmation-card")).toContainText("$24.78");
  await expect(page.locator(".confirmation-page")).not.toContainText(
    /sandbox|test payment|No real money/i,
  );
});
