import type { Pool, PoolClient } from "pg";

export const ordersPausedMessage =
  "The pantry is taking a short break. You can browse and save your bag. Please check back to place an order.";

export async function checkoutPaused(
  db: Pool | PoolClient,
  schema: string,
  lock = false,
) {
  try {
    const { rows } = await db.query<{ paused: boolean }>(
      `SELECT paused FROM ${schema}.checkout_controls WHERE singleton${lock ? " FOR SHARE" : ""}`,
    );
    return rows[0]?.paused === true;
  } catch (error) {
    if (!lock && (error as { code?: string })?.code === "42P01") return false;
    throw error;
  }
}

export async function setCheckoutPaused(
  pool: Pool,
  schema: string,
  paused: boolean,
  actor: string,
) {
  await pool.query(
    `WITH changed AS (
      UPDATE ${schema}.checkout_controls SET paused=$1
      WHERE singleton AND paused IS DISTINCT FROM $1 RETURNING paused
    )
    INSERT INTO ${schema}.owner_audit(actor,action,reference)
    SELECT $2, CASE WHEN paused THEN 'pause-orders' ELSE 'resume-orders' END, 'checkout' FROM changed`,
    [paused, actor],
  );
}
