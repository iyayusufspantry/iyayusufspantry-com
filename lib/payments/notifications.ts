import type Stripe from "stripe";
import type { PoolClient } from "pg";
import type { PaymentStore } from "./store";
import type { PaymentOrder } from "./store";
import { mailConfigured, operations } from "../operations/runtime";
import {
  ownerOrderEmail,
  sandboxOrderEmail,
  shipmentEmail,
} from "../emails/messages";
import { fulfillmentOptions } from "../commerce/fulfillment";
import {
  shippingAddressLines,
  type CustomerDetails,
  type TrackingDetails,
} from "./order-details";

function ownerNotificationAddress() {
  return process.env.OWNER_ORDER_NOTIFICATION_EMAIL?.trim().toLowerCase();
}

export async function queueOrderNotification(
  event: Stripe.Event,
  store: PaymentStore,
) {
  if (
    !mailConfigured() ||
    event.livemode !== store.live ||
    ![
      "checkout.session.completed",
      "checkout.session.async_payment_succeeded",
    ].includes(event.type)
  )
    return false;
  const session = event.data.object as Stripe.Checkout.Session;
  if (
    session.metadata?.integration !== store.integration ||
    session.payment_status !== "paid" ||
    !session.id?.startsWith(store.live ? "cs_live_" : "cs_test_")
  )
    return false;
  const order = await store.findSession(session.id);
  if (!order || order.status !== "paid") return false;
  const owner = store.live && order.paid_at && ownerNotificationAddress();
  if (owner) await queueOwnerOrderEmail(order, owner);
  const receipts =
    (store.live
      ? process.env.LIVE_ORDER_EMAILS
      : process.env.SANDBOX_ORDER_EMAILS) === "true";
  return (receipts && (await queueOrderEmail(order, store.live))) || !!owner;
}

async function queueOrderEmail(order: PaymentOrder, live = false) {
  const email = order.customer_details?.email?.toLowerCase();
  const recipients = (process.env.EMAIL_TEST_RECIPIENTS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  // Test-card purchases must never email arbitrary fictional/customer addresses.
  if (!email || (!live && !recipients.includes(email))) return false;
  await operations().enqueue(`${live ? "live" : "sandbox"}-order-${order.id}`, {
    from: process.env.EMAIL_FROM!,
    to: [email],
    subject: live
      ? "Your pantry payment is confirmed"
      : "Your pantry test payment is confirmed",
    ...(await sandboxOrderEmail({
      reference: order.id,
      subtotalCents: order.quote.totalCents ?? order.quote.subtotalCents,
      currency: order.quote.currency,
      fulfillment: order.quote.fulfillment,
      live,
    })),
  });
  return true;
}

async function queueOwnerOrderEmail(order: PaymentOrder, recipient: string) {
  const { quote } = order;
  const customer = order.customer_details;
  await operations().enqueue(`owner-order-${order.id}`, {
    from: process.env.EMAIL_FROM!,
    to: [recipient],
    subject: `New paid pantry order #${order.id.slice(0, 8)}`,
    ...(await ownerOrderEmail({
      reference: order.id,
      customer: [customer?.name, customer?.email, customer?.phone].filter(
        (detail): detail is string => !!detail,
      ),
      fulfillment: fulfillmentOptions[quote.fulfillment ?? "shipping"].label,
      address: shippingAddressLines(order.shipping_details ?? null),
      items: quote.lines.map((line, index) => {
        const stripeName =
          order.stripe_params.line_items?.[index]?.price_data?.product_data
            ?.name;
        const [, size, dietary] = line.variantId.split(":");
        return {
          name: [
            stripeName ??
              [line.productSlug.replaceAll("-", " "), size]
                .filter(Boolean)
                .join(" · "),
            dietary,
          ]
            .filter(Boolean)
            .join(" · "),
          quantity: line.quantity,
          totalCents: line.lineTotalCents,
        };
      }),
      subtotalCents: quote.subtotalCents,
      shippingCents: quote.shippingCents ?? 0,
      taxCents: quote.taxCents ?? 0,
      totalCents: quote.totalCents ?? quote.subtotalCents,
      currency: quote.currency,
    })),
  });
}

export async function queueShipmentNotification(
  db: PoolClient,
  key: string,
  order: { id: string; customer_details: CustomerDetails | null },
  tracking: TrackingDetails,
) {
  const email = order.customer_details?.email?.toLowerCase();
  if (!mailConfigured() || !email) return false;
  await operations().enqueue(
    key,
    {
      from: process.env.EMAIL_FROM!,
      to: [email],
      subject: `Tracking for your pantry order #${order.id.slice(0, 8)}`,
      ...(await shipmentEmail({ reference: order.id, ...tracking })),
    },
    db,
  );
  return true;
}

export async function recoverOrderNotifications() {
  if (!mailConfigured()) return;
  const owner = ownerNotificationAddress();
  if (owner) {
    const result = await operations().pool.query<PaymentOrder>(
      `SELECT orders.* FROM simbiat_checkout_live.orders AS orders
       WHERE status='paid' AND paid_at IS NOT NULL
         AND NOT EXISTS(SELECT 1 FROM simbiat_operations.mail WHERE id='owner-order-' || orders.id::text)
       ORDER BY paid_at LIMIT 100`,
    );
    for (const order of result.rows) await queueOwnerOrderEmail(order, owner);
  }
  const recipients = (process.env.EMAIL_TEST_RECIPIENTS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  for (const live of [false, true]) {
    if (
      (live
        ? process.env.LIVE_ORDER_EMAILS
        : process.env.SANDBOX_ORDER_EMAILS) !== "true"
    )
      continue;
    if (!live && !recipients.length) continue;
    const schema = live ? "simbiat_checkout_live" : "simbiat_checkout_test";
    const prefix = live ? "live" : "sandbox";
    const result = await operations().pool.query<PaymentOrder>(
      `SELECT orders.* FROM ${schema}.orders AS orders WHERE status='paid' ${live ? "" : "AND lower(customer_details->>'email')=ANY($1::text[])"} AND NOT EXISTS(SELECT 1 FROM simbiat_operations.mail WHERE id='${prefix}-order-' || orders.id::text) ORDER BY created_at LIMIT 100`,
      live ? [] : [recipients],
    );
    for (const order of result.rows) await queueOrderEmail(order, live);
  }
}
