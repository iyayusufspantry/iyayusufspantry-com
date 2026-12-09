// Client review captures. Public reads, local/sample owner data, one unpaid TEST session.
// Never enters card details, sends mail, changes stock, or changes production configuration.
import nextEnv from "@next/env";
import { chromium, expect } from "@playwright/test";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { createServer } from "node:http";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { parseEnv } from "node:util";
import assert from "node:assert/strict";
import Stripe from "stripe";
import { sandboxOrderEmail } from "../lib/emails/messages";

nextEnv.loadEnvConfig(process.cwd());
const root = process.cwd();
const dir = path.join(root, "artifacts/launch-demo-2026-11-15");
const shots = path.join(dir, "screenshots");
await mkdir(shots, { recursive: true });
const require = createRequire(import.meta.url);
const esbuild = require(
  createRequire(require.resolve("tsx")).resolve("esbuild"),
);
const publicOrigin = "https://www.iyayusufspantry.com";
const localOrigin = "http://localhost:3116";
const demoOrigin = "http://127.0.0.1:3117";
const manifest: {
  name: string;
  source: string;
  file: string;
  capturedAt: string;
}[] = [];
const cart = [
  {
    key: "pantry-people-cap:One size (adjustable):Standard",
    slug: "pantry-people-cap",
    size: "One size (adjustable)",
    dietary: "Standard",
    quantity: 1,
  },
  {
    key: "my-roots-have-flavor-shirt:Medium:Standard",
    slug: "my-roots-have-flavor-shirt",
    size: "Medium",
    dietary: "Standard",
    quantity: 1,
  },
];
const seed = JSON.stringify(cart);
const quote = {
  currency: "USD",
  subtotalCents: 6000,
  shippingCents: 0,
  taxCents: 495,
  totalCents: 6495,
  lines: [
    {
      variantId: cart[0].key,
      productSlug: cart[0].slug,
      quantity: 1,
      unitPriceCents: 3500,
      lineTotalCents: 3500,
    },
    {
      variantId: cart[1].key,
      productSlug: cart[1].slug,
      quantity: 1,
      unitPriceCents: 2500,
      lineTotalCents: 2500,
    },
  ],
};
const sample = {
  orders: [
    {
      id: "DEMO0001-sample-order",
      status: "paid",
      quote,
      created_at: "2026-11-15T10:00:00Z",
      fulfilled_at: null,
      customer_details: { name: "Demo Customer", email: "demo@example.com" },
      shipping_details: {
        name: "Demo Customer",
        address: {
          line1: "Sample address - review only",
          city: "Manvel",
          state: "TX",
          postal_code: "77578",
          country: "US",
        },
      },
    },
    {
      id: "DEMO0002-sample-order",
      status: "paid",
      quote: {
        ...quote,
        subtotalCents: 3500,
        shippingCents: 699,
        taxCents: 346,
        totalCents: 4545,
        lines: [quote.lines[0]],
      },
      created_at: "2026-11-14T10:00:00Z",
      fulfilled_at: "2026-11-14T15:00:00Z",
      customer_details: { name: "Sample Buyer", email: "sample@example.com" },
      shipping_details: null,
    },
  ],
  stock: [
    {
      variant_id: cart[0].key,
      name: "Pantry People Cap - One size (adjustable)",
      on_hand: 12,
      reserved: 0,
      initialized: true,
    },
    {
      variant_id: cart[1].key,
      name: "My Roots Have Flavor T-shirt - Medium",
      on_hand: 12,
      reserved: 1,
      initialized: true,
    },
    {
      variant_id: "palm-oil:32 oz:Standard",
      name: "African Red Palm Oil - 32 oz",
      on_hand: 20,
      reserved: 0,
      initialized: true,
    },
    {
      variant_id: "white-garri:1 lb:Standard",
      name: "Garri - 1 lb",
      on_hand: 50,
      reserved: 0,
      initialized: true,
    },
  ],
  counts: [{ status: "paid", count: 2 }],
  subscribers: [
    { status: "confirmed", count: 8 },
    { status: "pending", count: 2 },
  ],
  mail: [
    { status: "sent", count: 12 },
    { status: "queued", count: 1 },
  ],
  messages: [
    {
      id: "DEMO-MESSAGE",
      name: "Demo Customer",
      email: "demo@example.com",
      subject: "product",
      message:
        "Hello, could you tell me more about the Pantry People Cap? This is a sample inquiry for the walkthrough.",
      created_at: "2026-11-15T09:30:00Z",
      handled_at: null,
    },
  ],
};
await writeFile(
  path.join(dir, "sample-owner.json"),
  JSON.stringify(sample, null, 2),
);
const entry = path.join(dir, "owner-entry.tsx");
await writeFile(
  entry,
  `import React from 'react';
import { createRoot } from 'react-dom/client';
import { ContentProvider } from ${JSON.stringify(path.join(root, "components/content-provider"))};
import { OwnerDashboard } from ${JSON.stringify(path.join(root, "components/owner-dashboard"))};
const content = {products:[{slug:'pantry-people-cap',name:'Pantry People Cap'},{slug:'my-roots-have-flavor-shirt',name:'My Roots Have Flavor T-shirt'}]};
createRoot(document.getElementById('root')!).render(<ContentProvider content={content as any}><OwnerDashboard live /></ContentProvider>);`,
);
await esbuild.build({
  entryPoints: [entry],
  bundle: true,
  outfile: path.join(dir, "owner.js"),
  platform: "browser",
  format: "esm",
  jsx: "automatic",
  minify: true,
  tsconfig: path.join(root, "tsconfig.json"),
  define: { "process.env.NODE_ENV": '"production"' },
  logLevel: "warning",
});
const cssFiles = (await readdir(path.join(root, ".next/static/chunks"))).filter(
  (f) => f.endsWith(".css"),
);
await writeFile(
  path.join(dir, "global.css"),
  (
    await Promise.all(
      cssFiles.map((f) =>
        readFile(path.join(root, ".next/static/chunks", f), "utf8"),
      ),
    )
  ).join("\n"),
);
await writeFile(
  path.join(dir, "owner.html"),
  `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="/global.css"><link rel="stylesheet" href="/owner.css"><style>body{margin:0;background:#fcfaf5}#demo-banner{padding:14px 24px;background:#29325f;color:white;font:600 15px Arial;text-align:center}.page-bottom{padding-bottom:30px}</style></head><body><div id="demo-banner">DEMO ONLY - sample orders, stock, contacts and email counts. Nothing is saved.</div><div id="root"></div><script type="module" src="/owner.js"></script></body></html>`,
);
const receipt = await sandboxOrderEmail({
  live: true,
  reference: "DEMO0001 - sample only",
  subtotalCents: 6495,
  currency: "USD",
  previewOnly: true,
});
await writeFile(path.join(dir, "receipt.html"), receipt.html);
const staticServer = createServer(async (req, res) => {
  const pathname = new URL(req.url || "/", demoOrigin).pathname;
  if (pathname.startsWith("/api/owner")) {
    if (req.method !== "GET") {
      res.writeHead(405);
      res.end("Demo is read-only");
      return;
    }
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify(sample));
    return;
  }
  const allowed = [
    "/owner.html",
    "/owner.js",
    "/owner.css",
    "/global.css",
    "/receipt.html",
  ];
  if (!allowed.includes(pathname)) {
    res.writeHead(404);
    res.end();
    return;
  }
  res.writeHead(200, {
    "Content-Type": pathname.endsWith(".css")
      ? "text/css"
      : pathname.endsWith(".js")
        ? "text/javascript"
        : "text/html",
  });
  res.end(await readFile(path.join(dir, pathname.slice(1))));
});
await new Promise<void>((r) => staticServer.listen(3117, "127.0.0.1", r));
const server = spawn(
  process.execPath,
  [
    require.resolve("next/dist/bin/next"),
    "start",
    "--hostname",
    "localhost",
    "--port",
    "3116",
  ],
  {
    windowsHide: true,
    stdio: "ignore",
    env: {
      ...process.env,
      APP_URL: "https://pantry.example",
      STRIPE_PAYMENT_MODE: "live",
      STRIPE_API_KEY: "sk_live_demo_not_a_real_key",
      STRIPE_LIVE_WEBHOOK_SECRET: "whsec_demo_only",
      STRIPE_LIVE_TAX_READY: "true",
      STRIPE_CHECKOUT_ENABLED: "true",
    },
  },
);
const browser = await chromium.launch();
const view = { width: 1280, height: 780 };
let testSession: string | undefined;
let stripe: Stripe | undefined;
async function ready(page: import("@playwright/test").Page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      [...document.images].map((im) =>
        im.complete
          ? Promise.resolve()
          : new Promise((r) => {
              im.onload = r;
              im.onerror = r;
              setTimeout(r, 6000);
            }),
      ),
    );
  });
  await page.waitForTimeout(650);
}
async function visit(page: import("@playwright/test").Page, url: string) {
  let error: unknown;
  for (let i = 0; i < 3; i++)
    try {
      const r = await page.goto(url, {
        waitUntil: "domcontentloaded",
        timeout: 45000,
      });
      assert.ok(r && r.status() < 400, `HTTP ${r?.status()} ${url}`);
      await ready(page);
      return;
    } catch (e) {
      error = e;
    }
  throw error;
}
async function snap(
  page: import("@playwright/test").Page,
  name: string,
  source: string,
  selector?: string,
) {
  await ready(page);
  const file = path.join(shots, `${name}.png`);
  if (selector) await page.locator(selector).screenshot({ path: file });
  else await page.screenshot({ path: file });
  manifest.push({
    name,
    source,
    file: path.relative(root, file),
    capturedAt: new Date().toISOString(),
  });
  await writeFile(
    path.join(dir, "manifest.json"),
    JSON.stringify(manifest, null, 2),
  );
  console.log(`Captured ${name} (${source})`);
}
try {
  const page = await browser.newPage({
    viewport: view,
    reducedMotion: "reduce",
    timezoneId: "America/Chicago",
  });
  // Prevent accidental submissions in public screenshots; pages/content are genuine.
  await page.route("**/api/**", (r) =>
    r.request().method() === "GET" ? r.continue() : r.abort(),
  );
  for (const [name, route] of [
    ["home", "/"],
    ["shop", "/shop"],
    ["palm-oil", "/shop/palm-oil"],
    ["merch", "/shop?category=merch"],
    ["cap", "/shop/pantry-people-cap"],
    ["about", "/about"],
    ["recipes", "/recipes"],
    ["journal", "/blog"],
    ["stories", "/stories"],
    ["contact", "/contact"],
  ] as const) {
    await visit(page, publicOrigin + route);
    await snap(page, name, `Public website: ${route}`);
    if (name === "cap") {
      const zoom = page
        .getByRole("button", { name: /enlarge|zoom|larger|open.*image/i })
        .first();
      if (await zoom.count()) {
        await zoom.click();
        await snap(page, "cap-zoom", "Public product image viewer");
        await page.keyboard.press("Escape");
      }
    }
  }
  await page.addInitScript(
    (v) => sessionStorage.setItem("simbiat-scope-cart-v1", v),
    seed,
  );
  await visit(page, publicOrigin + "/cart");
  await expect(page.locator("body")).toContainText("Pantry People Cap");
  await snap(
    page,
    "bag",
    "Public website; sample selections in this browser only",
  );
  await visit(page, publicOrigin + "/checkout");
  await expect(
    page.getByRole("heading", { name: "Try a test checkout" }),
  ).toBeVisible();
  await snap(
    page,
    "checkout-public",
    "Public website: current sandbox checkout",
  );
  const mobile = await browser.newPage({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
    timezoneId: "America/Chicago",
  });
  await mobile.addInitScript(
    (v) => sessionStorage.setItem("simbiat-scope-cart-v1", v),
    seed,
  );
  for (const [name, route] of [
    ["mobile-home", "/"],
    ["mobile-merch", "/shop?category=merch"],
    ["mobile-checkout", "/checkout"],
  ] as const) {
    await visit(mobile, publicOrigin + route);
    await snap(mobile, name, `Public mobile website: ${route}`);
  }
  await mobile.close();
  const local = await browser.newPage({
    viewport: view,
    reducedMotion: "reduce",
    timezoneId: "America/Chicago",
  });
  await local.addInitScript(
    (v) => sessionStorage.setItem("simbiat-scope-cart-v1", v),
    seed,
  );
  await local.route("**/api/**", async (r) => {
    if (r.request().url().includes("/api/checkout/status"))
      return r.fulfill({
        json: {
          status: "paid",
          reference: "DEMO0001 - sample only",
          totalCents: 6495,
        },
      });
    if (r.request().method() !== "GET") return r.abort();
    return r.continue();
  });
  for (let i = 0; i < 40; i++) {
    try {
      if ((await fetch(localOrigin + "/checkout")).ok) break;
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  await visit(local, localOrigin + "/checkout");
  await expect(
    local.getByRole("heading", { name: "Checkout", exact: true }),
  ).toBeVisible();
  await snap(
    local,
    "checkout-live-preview",
    "Local live-mode UI preview; payments blocked",
  );
  await visit(
    local,
    localOrigin +
      "/order-confirmation?session_id=cs_live_demoExample1234567890",
  );
  await expect(
    local.getByRole("heading", { name: "Payment confirmed", exact: true }),
  ).toBeVisible();
  await snap(
    local,
    "confirmation",
    "Local UI with sample paid-status response; no transaction",
  );
  await local.close();
  const owner = await browser.newPage({
    viewport: { width: 1280, height: 950 },
    reducedMotion: "reduce",
    timezoneId: "America/Chicago",
  });
  await visit(owner, demoOrigin + "/owner.html");
  await expect(
    owner.getByRole("heading", { name: "Owner dashboard", exact: true }),
  ).toBeVisible();
  await expect(
    owner.getByRole("heading", { name: "Orders", exact: true }),
  ).toBeVisible();
  await snap(
    owner,
    "owner-orders",
    "Actual OwnerDashboard component; local sample data only",
  );
  await owner
    .getByRole("button", { name: "View details for order DEMO0001" })
    .click();
  await snap(
    owner,
    "owner-details",
    "Actual OwnerDashboard component; local sample order only",
    "#dashboard-section",
  );
  await owner.getByRole("button", { name: "Stock", exact: true }).click();
  await snap(
    owner,
    "owner-stock",
    "Actual OwnerDashboard component; local sample stock only",
    "#dashboard-section",
  );
  await owner
    .getByRole("button", { name: "Contact inbox", exact: false })
    .click();
  await snap(
    owner,
    "owner-inbox",
    "Actual OwnerDashboard component; local sample message only",
    "#dashboard-section",
  );
  await owner
    .getByRole("button", { name: "Newsletter & email", exact: true })
    .click();
  await snap(
    owner,
    "owner-email",
    "Actual OwnerDashboard component; local sample counts only",
    "#dashboard-section",
  );
  await visit(owner, demoOrigin + "/receipt.html");
  await snap(
    owner,
    "receipt",
    "Actual receipt template rendered locally; sample $64.95, not sent",
  );
  await owner.screenshot({
    path: path.join(shots, "receipt-full.png"),
    fullPage: true,
  });
  await owner.screenshot({
    path: path.join(shots, "receipt-excerpt.png"),
    clip: { x: 340, y: 190, width: 600, height: 710 },
  });
  manifest.push({
    name: "receipt-excerpt",
    source:
      "Actual receipt template, sample details only; native screenshot crop",
    file: path.relative(root, path.join(shots, "receipt-excerpt.png")),
    capturedAt: new Date().toISOString(),
  });
  await writeFile(
    path.join(dir, "manifest.json"),
    JSON.stringify(manifest, null, 2),
  );
  await owner.close();
  // A genuine Stripe TEST session, independently of application stock/orders.
  const env = parseEnv(await readFile(".env", "utf8"));
  assert.match(
    env.STRIPE_SECRET_KEY || "",
    /^(sk|rk)_test_/,
    "Hosted demo requires a test key",
  );
  stripe = new Stripe(env.STRIPE_SECRET_KEY!, {
    timeout: 20000,
    maxNetworkRetries: 1,
  });
  const session = await stripe.checkout.sessions.create(
    {
      mode: "payment",
      adaptive_pricing: { enabled: false },
      payment_method_types: ["card"],
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: 3500,
            product_data: { name: "Pantry People Cap - DEMO" },
          },
        },
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: 2500,
            product_data: {
              name: "My Roots Have Flavor T-shirt (Medium) - DEMO",
            },
          },
        },
      ],
      shipping_address_collection: { allowed_countries: ["US"] },
      success_url: publicOrigin + "/order-confirmation",
      cancel_url: publicOrigin + "/checkout",
      custom_text: {
        submit: {
          message: "Demonstration in test mode. No goods will be shipped.",
        },
      },
      metadata: { purpose: "client-pdf-demo-2026-11-15" },
      expires_at: Math.floor(Date.now() / 1000) + 3600,
    },
    { idempotencyKey: "client-pdf-hosted-demo-2026-11-15-v2" },
  );
  testSession = session.id;
  assert.equal(session.livemode, false);
  assert.ok(session.url);
  await visit(page, session.url);
  await expect(page.locator("body")).toContainText(/test mode|test|sandbox/i, {
    timeout: 30000,
  });
  await page.waitForTimeout(10000);
  await snap(
    page,
    "stripe-hosted",
    "Actual Stripe-hosted TEST checkout; no card/address entered; tax disabled in this demo",
  );
  await stripe.checkout.sessions.expire(session.id);
  const expired = await stripe.checkout.sessions.retrieve(session.id);
  assert.equal(expired.status, "expired");
  assert.equal(expired.payment_status, "unpaid");
  await writeFile(
    path.join(dir, "hosted-test.json"),
    JSON.stringify(
      {
        id: session.id,
        livemode: false,
        status: expired.status,
        paymentStatus: expired.payment_status,
        charged: false,
        noApplicationOrder: true,
        noStockChange: true,
      },
      null,
      2,
    ),
  );
  await page.close();
  console.log(
    `Completed ${manifest.length} screenshots. No live payments or application writes.`,
  );
} finally {
  if (testSession && stripe) {
    const s = await stripe.checkout.sessions.retrieve(testSession);
    if (s.status === "open") await stripe.checkout.sessions.expire(testSession);
  }
  await browser.close();
  server.kill();
  await new Promise<void>((r) => staticServer.close(() => r()));
}
