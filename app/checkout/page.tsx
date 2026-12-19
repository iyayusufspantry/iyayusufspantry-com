import { CheckoutPage } from "@/components/commerce";
import { StripeCheckout } from "@/components/stripe-checkout";
import { EmptyState } from "@/components/catalog";
import Link from "next/link";
import { checkoutEnabled, paymentMode } from "@/lib/payments/config";
import {
  checkoutPaused,
  ordersPausedMessage,
} from "@/lib/payments/checkout-controls";
import { payments } from "@/lib/payments/runtime";
import { pickupTaxAddress } from "@/lib/payments/fulfillment";
export const metadata = { title: "Checkout" };

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ cancelled?: string; fulfillment?: string }>;
}) {
  const params = await searchParams;
  if (!checkoutEnabled()) return <CheckoutPage />;
  const { pool, config } = payments();
  if (await checkoutPaused(pool, config.schema))
    return (
      <div className="site-container page-bottom py-16">
        <EmptyState title="Orders are paused" description={ordersPausedMessage}>
          <Link className="text-link" href="/shop">
            Browse the pantry
          </Link>
        </EmptyState>
      </div>
    );
  return (
    <StripeCheckout
      cancelled={params.cancelled === "1"}
      live={paymentMode() === "live"}
      pickupAvailable={Boolean(pickupTaxAddress())}
      returnMethod={params.fulfillment}
    />
  );
}
