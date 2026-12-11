import { CheckoutPage } from "@/components/commerce";
import { StripeCheckout } from "@/components/stripe-checkout";
import { checkoutEnabled, paymentMode } from "@/lib/payments/config";
export const metadata = { title: "Checkout" };

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ cancelled?: string }>;
}) {
  const params = await searchParams;
  return checkoutEnabled() ? (
    <StripeCheckout
      cancelled={params.cancelled === "1"}
      live={paymentMode() === "live"}
    />
  ) : (
    <CheckoutPage />
  );
}
