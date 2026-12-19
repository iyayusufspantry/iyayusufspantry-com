import { test } from "node:test";
import assert from "node:assert/strict";
import {
  contactEmail,
  newsletterEmail,
  ownerOrderEmail,
  sandboxOrderEmail,
  shipmentEmail,
} from "../lib/emails/messages";

test("newsletter preserves confirmation and unsubscribe tokens in HTML and plain text", async () => {
  const confirmationUrl = `https://pantry.example/newsletter/confirm#token=${"a".repeat(64)}`;
  const unsubscribeUrl = `https://pantry.example/newsletter/unsubscribe#token=${"b".repeat(64)}`;
  const { html, text } = await newsletterEmail({
    confirmationUrl,
    unsubscribeUrl,
  });
  for (const body of [html, text]) {
    assert.ok(body.includes(confirmationUrl));
    assert.ok(body.includes(unsubscribeUrl));
    assert.match(body, /24 hours/);
    assert.doesNotMatch(body, /Design preview/);
  }
  assert.match(html, /Confirm my subscription/);
  assert.match(
    html,
    /https:\/\/www\.iyayusufspantry\.com\/brand\/iya-yusufs-pantry-horizontal\.png/,
  );
  assert.match(html, /A taste of home\. A world of good food\./);
});

test("contact messages escape customer content and preserve paragraphs and reply destination", async () => {
  const { html, text } = await contactEmail({
    name: '<img src=x onerror="alert(1)">',
    email: "customer@example.com",
    subject: "product",
    message: 'First line\n<script>alert("unsafe")</script>\nLast line',
    reference: "contact-123",
  });
  assert.doesNotMatch(html, /<script>|<img src=x/);
  assert.match(html, /&lt;script&gt;/);
  assert.match(html, /href="mailto:customer@example.com"/);
  assert.match(text, /First line/);
  assert.match(text, /Last line/);
  assert.match(text, /contact-123/);
  assert.match(text, /Product inquiry/);
});

test("sandbox receipt keeps the test disclaimer, correct cents, and order reference in both formats", async () => {
  const content = await sandboxOrderEmail({
    reference: "order-123",
    subtotalCents: 2401,
    currency: "USD",
  });
  for (const body of [content.html, content.text]) {
    assert.match(body, /24\.01 USD/);
    assert.match(body, /order-123/);
    assert.match(
      body,
      /No real payment was collected and no goods will be shipped/,
    );
    assert.match(body, /Item subtotal/);
  }
});

test("live receipt states the full paid total without a sandbox disclaimer", async () => {
  const content = await sandboxOrderEmail({
    reference: "live-order-123",
    subtotalCents: 2478,
    currency: "USD",
    live: true,
  });
  for (const body of [content.html, content.text]) {
    assert.match(body, /24\.78 USD/);
    assert.match(body, /live-order-123/);
    assert.match(body, /Order total, including shipping and tax/);
    assert.doesNotMatch(
      body,
      /sandbox|test order|No real payment|No goods will be shipped/i,
    );
  }
});

test("paid owner alert contains the items, fulfillment information and paid breakdown", async () => {
  const { html, text } = await ownerOrderEmail({
    reference: "paid-123",
    customer: ["Customer Name", "customer@example.com"],
    fulfillment: "Free local delivery",
    address: ["123 Example Street", "Manvel, TX 77578"],
    items: [
      { name: "Classic Chin Chin · Small", quantity: 4, totalCents: 4000 },
    ],
    subtotalCents: 4000,
    shippingCents: 0,
    taxCents: 325,
    totalCents: 4325,
    currency: "USD",
  });
  for (const body of [html, text]) {
    assert.match(body, /paid-123/);
    assert.match(body, /customer@example.com/);
    assert.match(body, /Manvel, TX 77578/);
    assert.match(body, /Classic Chin Chin/);
    assert.match(body, /Small/);
    assert.match(body, /Free local delivery/);
    assert.match(body, /\$40\.00/);
    assert.match(body, /\$0\.00/);
    assert.match(body, /\$3\.25/);
    assert.match(body, /\$43\.25/);
  }
});

test("shipment email includes the carrier, tracking number and order reference", async () => {
  const { html, text } = await shipmentEmail({
    reference: "shipped-123",
    carrier: "USPS",
    trackingNumber: "9400111899223835161861",
  });
  for (const body of [html, text]) {
    assert.match(body, /USPS/);
    assert.match(body, /9400111899223835161861/);
    assert.match(body, /shipped-123/);
  }
});
