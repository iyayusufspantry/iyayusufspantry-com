"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, LockKeyhole } from "lucide-react";
import { useCart, useLoadDemoCart } from "./cart-provider";
import { useContent } from "./content-provider";
import { PageHeading } from "./catalog";
import { Button } from "./ui/button";
import { findVariant } from "@/lib/commerce/catalog";
import { selectCartSubtotal } from "@/lib/cart-store";
import { money } from "@/data/products";
import {
  fulfillmentOptions,
  isLocalDeliveryZip,
  localDeliveryMinimumCents,
  shippingCentsFor,
  type FulfillmentMethod,
} from "@/lib/commerce/fulfillment";

const deliveryFields = [
  {
    name: "name",
    label: "Recipient name",
    autoComplete: "shipping name",
    maxLength: 100,
  },
  {
    name: "line1",
    label: "Street address",
    autoComplete: "shipping address-line1",
    maxLength: 150,
  },
  {
    name: "line2",
    label: "Apartment or unit (optional)",
    autoComplete: "shipping address-line2",
    maxLength: 100,
  },
  {
    name: "city",
    label: "City",
    autoComplete: "shipping address-level2",
    maxLength: 100,
  },
  {
    name: "zip",
    label: "ZIP code",
    autoComplete: "shipping postal-code",
    maxLength: 10,
  },
];

export function StripeCheckout({
  cancelled,
  live = false,
  pickupAvailable,
  returnMethod,
}: {
  cancelled: boolean;
  live?: boolean;
  pickupAvailable: boolean;
  returnMethod?: string;
}) {
  const { variants, products } = useContent();
  const items = useCart((state) => state.items);
  const ready = useCart((state) => state.ready);
  const subtotal = useCart(selectCartSubtotal);
  const loadDemo = useLoadDemoCart();
  const subtotalCents = Math.round(subtotal * 100);
  const [method, setMethod] = useState<FulfillmentMethod>(
    returnMethod === "local-delivery" ||
      (returnMethod === "pickup" && pickupAvailable)
      ? returnMethod
      : "shipping",
  );
  const shipping = shippingCentsFor(subtotalCents, method, live) / 100;
  const deliveryBelowMinimum =
    method === "local-delivery" && subtotalCents < localDeliveryMinimumCents;
  const requestStorageKey = live
    ? "simbiat-live-checkout-request"
    : "simbiat-checkout-request";
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const inFlight = useRef(false);
  const request = useRef<{ fingerprint: string; id: string } | null>(null);

  async function checkout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    const form = new FormData(event.currentTarget);
    const fulfillment =
      method === "shipping"
        ? undefined
        : method === "pickup"
          ? { method }
          : {
              method,
              ...Object.fromEntries(
                deliveryFields.map(({ name }) => [
                  name,
                  String(form.get(name) ?? "").trim(),
                ]),
              ),
            };
    if (
      method === "local-delivery" &&
      !isLocalDeliveryZip(String(form.get("zip") ?? "").trim())
    ) {
      setError("Free local delivery is available only in ZIP 77578.");
      return;
    }
    inFlight.current = true;
    setBusy(true);
    setError("");
    try {
      const selections = items
        .map((item) => ({
          variantId:
            findVariant(variants, item.slug, item.size, item.dietary)?.id ?? "",
          quantity: item.quantity,
        }))
        .sort((a, b) => a.variantId.localeCompare(b.variantId));
      let fingerprint = JSON.stringify(selections);
      if (fulfillment) {
        const digest = await crypto.subtle.digest(
          "SHA-256",
          new TextEncoder().encode(JSON.stringify([selections, fulfillment])),
        );
        fingerprint = Array.from(new Uint8Array(digest), (byte) =>
          byte.toString(16).padStart(2, "0"),
        ).join("");
      }
      // Reuse the request across reloads and uncertain network failures.
      if (!request.current) {
        try {
          request.current = JSON.parse(
            sessionStorage.getItem(requestStorageKey) || "null",
          );
        } catch {
          /* Storage is optional. */
        }
      }
      if (request.current?.fingerprint !== fingerprint)
        request.current = { fingerprint, id: crypto.randomUUID() };
      try {
        sessionStorage.setItem(
          requestStorageKey,
          JSON.stringify(request.current),
        );
      } catch {
        /* In-memory retries still work. */
      }
      const response = await fetch("/api/checkout/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: selections,
          requestId: request.current!.id,
          fulfillment,
        }),
        signal: AbortSignal.timeout(60000),
      });
      const result = await response.json();
      if (!response.ok) {
        if (response.status === 409) {
          request.current = null;
          try {
            sessionStorage.removeItem(requestStorageKey);
          } catch {
            /* Storage is optional. */
          }
        }
        throw new Error(
          result.error || "Checkout is unavailable. Please try again.",
        );
      }
      const destination = new URL(result.url);
      if (
        destination.protocol !== "https:" ||
        destination.hostname !== "checkout.stripe.com"
      )
        throw new Error("Invalid checkout destination.");
      window.location.assign(destination.href);
    } catch (error) {
      setError(
        error instanceof Error && error.name !== "TimeoutError"
          ? error.message
          : "Checkout timed out. Please retry with the same bag.",
      );
      setBusy(false);
      inFlight.current = false;
    }
  }

  return (
    <div className="site-container page-bottom">
      <PageHeading
        eyebrow="Checkout"
        title={live ? "Checkout" : "Try a test checkout"}
        description={
          live
            ? "Secure payment for your pantry order."
            : "Complete a sandbox purchase with Stripe. No real money will be charged or goods shipped."
        }
      />
      <p className="notice mb-7">
        {live
          ? "Standard shipping $6.99. Free shipping on orders of $60 or more. Tax is calculated at Stripe checkout."
          : "Sandbox only - Sample inventory - Test shipping $0.00 - Test tax $0.00"}
      </p>
      {cancelled && (
        <p className="notice mb-7" role="status">
          You returned from Stripe. Your bag is still here.{" "}
          {method === "local-delivery" &&
            "Enter the same delivery details to resume payment. "}
          Unpaid reservations are released when the session expires.
        </p>
      )}
      <div className="commerce-grid">
        <section className="checkout-section">
          <h2>
            <LockKeyhole size={24} /> Secure checkout with Stripe
          </h2>
          <form onSubmit={checkout}>
            <fieldset className="mt-6 grid gap-3" disabled={busy}>
              <legend className="mb-2 font-semibold">
                How would you like to receive your order?
              </legend>
              {(Object.keys(fulfillmentOptions) as FulfillmentMethod[])
                .filter((option) => option !== "pickup" || pickupAvailable)
                .map((option) => (
                  <label
                    key={option}
                    className="flex items-start gap-3 rounded-md border p-3"
                  >
                    <input
                      type="radio"
                      name="fulfillment-method"
                      value={option}
                      checked={method === option}
                      onChange={() => {
                        setMethod(option);
                        setError("");
                      }}
                      className="mt-1 accent-current"
                    />
                    <span>
                      <strong>{fulfillmentOptions[option].label}</strong>
                      {option !== "shipping" && (
                        <span className="fine-print mt-1 block">
                          {fulfillmentOptions[option].detail}
                        </span>
                      )}
                    </span>
                  </label>
                ))}
            </fieldset>
            {method === "local-delivery" && (
              <fieldset className="mt-5 grid gap-3" disabled={busy}>
                <legend className="mb-2 font-semibold">
                  Local delivery address in Texas
                </legend>
                {deliveryBelowMinimum && (
                  <p className="notice">
                    Add at least{" "}
                    {money((localDeliveryMinimumCents - subtotalCents) / 100)}{" "}
                    in items to qualify for free local delivery.
                  </p>
                )}
                {deliveryFields.map(
                  ({ name, label, autoComplete, maxLength }) => (
                    <label key={name} className="grid gap-1">
                      {label}
                      <input
                        className="rounded-md border bg-transparent px-3 py-2"
                        name={name}
                        autoComplete={autoComplete}
                        required={name !== "line2"}
                        inputMode={name === "zip" ? "numeric" : undefined}
                        maxLength={maxLength}
                      />
                    </label>
                  ),
                )}
              </fieldset>
            )}
            <p className="mt-4">
              {method === "shipping"
                ? "Enter your email, US shipping address and payment details on Stripe's secure payment page."
                : "Enter your email, billing address and payment details on Stripe's secure payment page."}
            </p>
            {!live && (
              <p className="mt-4">
                For a successful test, use card{" "}
                <strong>4242 4242 4242 4242</strong>, any future expiry date,
                and any three-digit CVC. Use fictional contact and delivery
                details.
              </p>
            )}
            <p className="fine-print mt-4">
              {live
                ? "Your contact and delivery details are saved to process your order. A confirmation email follows verified payment."
                : "Test orders and delivery details are saved so we can verify the checkout. Confirmation emails are not enabled yet."}
            </p>
            {!live && !items.length && ready && (
              <Button
                type="button"
                className="mt-6"
                variant="outline"
                onClick={loadDemo}
              >
                Load sample cart
              </Button>
            )}
            <Button
              type="submit"
              className="mt-8 w-full"
              disabled={!ready || !items.length || busy || deliveryBelowMinimum}
            >
              {busy
                ? "Opening Stripe…"
                : live
                  ? "Continue to secure payment"
                  : "Continue to Stripe — test payment"}
              <ArrowRight />
            </Button>
          </form>
          {error && (
            <p className="notice mt-4" role="alert">
              {error}
            </p>
          )}
          <Link className="text-link mt-6" href="/cart">
            Back to your bag
          </Link>
        </section>
        <aside className="order-summary">
          <h2>{live ? "Your order" : "Your test order"}</h2>
          <div className="summary-items">
            {items.map((item) => {
              const variant = findVariant(
                variants,
                item.slug,
                item.size,
                item.dietary,
              );
              return (
                <div className="summary-item" key={item.key}>
                  <div className="flex-1">
                    <strong>
                      {products.find((p) => p.slug === item.slug)?.name ||
                        item.slug}
                    </strong>
                    <span>
                      {item.size} · Qty {item.quantity}
                    </span>
                  </div>
                  <span>
                    {money(((variant?.priceCents ?? 0) * item.quantity) / 100)}
                  </span>
                </div>
              );
            })}
          </div>
          <dl className="summary-totals">
            <div>
              <dt>Subtotal</dt>
              <dd>{money(subtotal)}</dd>
            </div>
            <div>
              <dt>
                {method === "pickup"
                  ? "Pickup"
                  : method === "local-delivery"
                    ? "Local delivery"
                    : live
                      ? "Shipping"
                      : "Test shipping"}
              </dt>
              <dd>{money(shipping)}</dd>
            </div>
            <div>
              <dt>{live ? "Tax" : "Test tax"}</dt>
              <dd>{live ? "Calculated at checkout" : "$0.00"}</dd>
            </div>
            <div className="summary-total">
              <dt>{live ? "Before tax" : "Test total"}</dt>
              <dd>
                {money(subtotal + shipping)} <small>USD</small>
              </dd>
            </div>
          </dl>
          <p className="fine-print">
            Price and availability are checked again before Stripe opens.
          </p>
        </aside>
      </div>
    </div>
  );
}

type OrderStatus = {
  status: "pending" | "paid" | "cancelled" | "review";
  reference: string;
  totalCents: number;
  fulfillment?: FulfillmentMethod;
};
export function StripeConfirmation({ sessionId }: { sessionId: string }) {
  const live = sessionId.startsWith("cs_live_");
  const [order, setOrder] = useState<OrderStatus | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    const abort = new AbortController();
    let count = 0;
    async function poll() {
      try {
        const response = await fetch(
          `/api/checkout/status?session_id=${encodeURIComponent(sessionId)}`,
          { cache: "no-store", signal: abort.signal },
        );
        const result = await response.json();
        if (!response.ok)
          throw new Error(result.error || "Could not load your order.");
        if (stopped) return;
        setOrder(result);
        setError("");
        if (result.status !== "pending") {
          try {
            sessionStorage.removeItem(
              live
                ? "simbiat-live-checkout-request"
                : "simbiat-checkout-request",
            );
          } catch {
            /* Storage is optional. */
          }
          return;
        }
      } catch (error) {
        if (stopped) return;
        setError(
          error instanceof Error ? error.message : "Could not load your order.",
        );
      }
      if (++count < 20) timer = setTimeout(poll, 2000);
      else
        setError(
          "Confirmation is taking longer than expected. Check again shortly; you do not need to pay again.",
        );
    }
    void poll();
    return () => {
      stopped = true;
      abort.abort();
      clearTimeout(timer);
    };
  }, [sessionId, attempt, live]);
  const title =
    order?.status === "paid"
      ? live
        ? "Payment confirmed"
        : "Test payment confirmed"
      : order?.status === "cancelled"
        ? live
          ? "Checkout ended"
          : "Test checkout ended"
        : order?.status === "review"
          ? live
            ? "Payment needs review"
            : "Test payment needs review"
          : live
            ? "Confirming your payment"
            : "Confirming your test payment";
  return (
    <div className="confirmation-page site-container">
      <span className="eyebrow">{live ? "Your order" : "Stripe sandbox"}</span>
      <h1>{title}</h1>
      <div className="notice mt-6" role="status">
        {order?.status === "paid"
          ? live
            ? "Thank you. Your payment is confirmed and your order has been saved."
            : "Your test order is saved and sample stock has been updated. No real money was charged."
          : order?.status === "cancelled"
            ? "This checkout expired or its payment failed. The reserved stock has been released."
            : order?.status === "review"
              ? "Payment arrived after the reservation ended. This order needs manual review before fulfillment."
              : "Waiting for verified payment confirmation from Stripe. Please keep this page open."}
      </div>
      {order && (
        <section className="confirmation-card">
          <p>Order reference: {order.reference}</p>
          <p className="mt-4">
            {live ? "Order total" : "Test total"}:{" "}
            <strong>{money(order.totalCents / 100)} USD</strong>
          </p>
          {live &&
            order.status === "paid" &&
            order.fulfillment &&
            order.fulfillment !== "shipping" && (
              <p className="mt-4">
                {fulfillmentOptions[order.fulfillment].label}.{" "}
                {fulfillmentOptions[order.fulfillment].detail}
              </p>
            )}
        </section>
      )}
      {error && (
        <p className="notice mt-4" role="alert">
          {error}
        </p>
      )}
      {error && (
        <Button
          className="mt-4"
          onClick={() => setAttempt((value) => value + 1)}
        >
          Check again
        </Button>
      )}
      <p className="fine-print mt-6">
        {live
          ? "Keep your order reference. Contact the pantry if you need help with your order."
          : "This is a sandbox order. No goods will be shipped and no confirmation email is sent."}
      </p>
      <Link className="text-link mt-6" href="/shop">
        Continue shopping <ArrowRight size={16} />
      </Link>
    </div>
  );
}
