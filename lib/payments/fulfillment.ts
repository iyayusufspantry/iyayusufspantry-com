import type Stripe from "stripe";
import { CommerceError } from "../commerce/catalog";
import { isLocalDeliveryZip, localDeliveryZip } from "../commerce/fulfillment";
import type { PaymentOrder } from "./store";

export type LocalAddress = {
  line1: string;
  line2?: string;
  city: string;
  state: "TX";
  postal_code: string;
  country: "US";
};

export type Fulfillment =
  | { method: "shipping" }
  | { method: "pickup"; address: LocalAddress }
  | { method: "local-delivery"; address: LocalAddress; name: string };

export function pickupTaxAddress(): LocalAddress | undefined {
  const line1 = process.env.STRIPE_PICKUP_ADDRESS_LINE1?.trim();
  if (line1)
    return {
      line1,
      city: "Manvel",
      state: "TX",
      postal_code: localDeliveryZip,
      country: "US",
    };
}

function field(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  const text = value.trim();
  if (text.length > max || /[\r\n\t]/.test(text)) return "";
  return text;
}

export function parseFulfillment(input: unknown): Fulfillment {
  if (input === undefined) return { method: "shipping" };
  if (
    input &&
    typeof input === "object" &&
    !Array.isArray(input) &&
    "method" in input
  ) {
    if (input.method === "shipping") return { method: "shipping" };
    if (input.method === "pickup") {
      const address = pickupTaxAddress();
      if (!address)
        throw new CommerceError(
          "PICKUP_UNAVAILABLE",
          "Local pickup is unavailable for online checkout.",
        );
      return { method: "pickup", address };
    }
    if (input.method === "local-delivery") {
      const name = field("name" in input ? input.name : undefined, 100);
      const line1 = field("line1" in input ? input.line1 : undefined, 150);
      const line2 = field("line2" in input ? input.line2 : undefined, 100);
      const city = field("city" in input ? input.city : undefined, 100);
      const postal_code = field("zip" in input ? input.zip : undefined, 10);
      if (!isLocalDeliveryZip(postal_code))
        throw new CommerceError(
          "DELIVERY_AREA",
          "Free local delivery is available only in ZIP 77578.",
        );
      if (
        !name ||
        !line1 ||
        !city ||
        ("line2" in input && input.line2 && !line2)
      )
        throw new CommerceError(
          "DELIVERY_ADDRESS",
          "Enter the recipient name and complete local delivery address.",
        );
      return {
        method: "local-delivery",
        name,
        address: {
          line1,
          ...(line2 ? { line2 } : {}),
          city,
          state: "TX",
          postal_code,
          country: "US",
        },
      };
    }
  }
  throw new CommerceError(
    "INVALID_FULFILLMENT",
    "Select a valid way to receive your order.",
  );
}

export async function getCheckoutSession(stripe: Stripe, order: PaymentOrder) {
  if (order.session_id)
    return stripe.checkout.sessions.retrieve(order.session_id);
  const params = { ...order.stripe_params };
  if (order.fulfillment_tax_address) {
    const address = order.fulfillment_tax_address;
    const name = order.shipping_details?.name ?? "Iya Yusuf's Pantry";
    // With no shipping collection in Checkout, Stripe Tax uses this saved location.
    const customer = await stripe.customers.create(
      { shipping: { address, name } },
      { idempotencyKey: `checkout-tax-location-${order.id}` },
    );
    params.customer = customer.id;
    params.customer_update = { address: "never" };
  }
  return stripe.checkout.sessions.create(params, {
    idempotencyKey: `checkout-${order.id}`,
  });
}
