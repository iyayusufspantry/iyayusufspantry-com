import { connection } from "next/server";
import { getContent } from "@/lib/content/server";
import { CartPage } from "@/components/commerce";
import { checkoutEnabled, paymentMode } from "@/lib/payments/config";
export async function generateMetadata() {
  const copy = (await getContent()).copy["app/cart/page.tsx"];
  return { title: copy["copy-1"] };
}
export default async function Page() {
  await connection();
  return <CartPage live={checkoutEnabled() && paymentMode() === "live"} />;
}
