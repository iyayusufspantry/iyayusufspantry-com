import "server-only";
import { connection } from "next/server";
import { checkoutEnabled, paymentMode } from "./config";
import { payments } from "./runtime";

export async function inStockVariantIds() {
  if (!checkoutEnabled() || paymentMode() !== "live") return;
  await connection();
  const { pool, config } = payments();
  try {
    const { rows } = await pool.query<{ variant_id: string }>(
      `SELECT variant_id FROM ${config.schema}.stock WHERE on_hand > reserved`,
    );
    return rows.map(({ variant_id }) => variant_id);
  } catch {
    console.error("Live storefront inventory is temporarily unavailable.");
  }
}
