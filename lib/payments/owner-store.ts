import { randomUUID } from "node:crypto";
import type { Pool, PoolClient } from "pg";
import type { Quote } from "../commerce/catalog";
import { OperationsStore } from "../operations/store";
import { OperationError } from "../operations/validation";
import type {
  CustomerDetails,
  ShipmentDetails,
  TrackingDetails,
} from "./order-details";

type FulfillmentOrder = {
  id: string;
  status: string;
  fulfilled_at: Date | null;
  quote: Quote;
  shipment: ShipmentDetails | null;
  customer_details: CustomerDetails | null;
};

type QueueShipment = (
  db: PoolClient,
  key: string,
  order: FulfillmentOrder,
  tracking: TrackingDetails,
) => Promise<boolean>;

export class OwnerStore {
  private db: OperationsStore;
  constructor(
    private pool: Pool,
    private schema = "simbiat_checkout_test",
  ) {
    this.db = new OperationsStore(pool, schema);
  }
  async overview(page = 0, showCancelled = false) {
    const [orders, stock, counts] = await Promise.all([
      this.pool.query(
        `SELECT id,status,quote,customer_details,shipping_details,session_id,created_at,fulfilled_at,shipment
         FROM ${this.schema}.orders WHERE ($2 OR status <> 'cancelled')
         ORDER BY created_at DESC,id LIMIT 25 OFFSET $1`,
        [page * 25, showCancelled],
      ),
      this.pool.query(
        `SELECT variant_id,on_hand,reserved FROM ${this.schema}.stock ORDER BY variant_id`,
      ),
      this.pool.query(
        `SELECT status,count(*)::int AS count FROM ${this.schema}.orders GROUP BY status`,
      ),
    ]);
    return { orders: orders.rows, stock: stock.rows, counts: counts.rows };
  }
  async fulfill(
    id: string,
    actor: string,
    options: {
      fulfill?: boolean;
      tracking?: TrackingDetails;
      enqueue?: QueueShipment;
    } = {},
  ) {
    return this.db.transaction(async (db) => {
      const order = (
        await db.query<FulfillmentOrder>(
          `SELECT id,status,quote,customer_details,fulfilled_at,shipment
           FROM ${this.schema}.orders WHERE id=$1 FOR UPDATE`,
          [id],
        )
      ).rows[0];
      if (!order) throw new OperationError(404, "Order not found.");
      if (order.status !== "paid")
        throw new OperationError(409, "Only a paid order can be fulfilled.");
      const { tracking, enqueue } = options;
      if (
        tracking &&
        order.quote.fulfillment &&
        order.quote.fulfillment !== "shipping"
      )
        throw new OperationError(
          409,
          "Carrier tracking is available for shipped orders.",
        );
      const fulfill = options.fulfill !== false;
      if (!fulfill && !order.fulfilled_at)
        throw new OperationError(
          409,
          "Mark the order fulfilled before updating its tracking.",
        );
      const newlyFulfilled = fulfill && !order.fulfilled_at;
      const changedTracking =
        tracking &&
        (order.shipment?.carrier !== tracking.carrier ||
          order.shipment?.trackingNumber !== tracking.trackingNumber)
          ? tracking
          : null;
      const shipment = changedTracking
        ? { ...changedTracking, emailQueued: false }
        : order.shipment;
      let newlyQueued = false;
      if (shipment && enqueue && !shipment.emailQueued) {
        newlyQueued = await enqueue(
          db,
          `live-shipment-${id}-${randomUUID()}`,
          order,
          shipment,
        );
        shipment.emailQueued = newlyQueued;
      }
      if (!newlyFulfilled && !changedTracking && !newlyQueued)
        return {
          trackingEmailQueued: shipment?.emailQueued ?? false,
          newlyQueued,
        };
      await db.query(
        `UPDATE ${this.schema}.orders SET fulfilled_at=COALESCE(fulfilled_at,now()),
         shipment=$2,updated_at=now() WHERE id=$1`,
        [id, shipment],
      );
      await db.query(
        `INSERT INTO ${this.schema}.owner_audit(actor,action,reference,details)
         VALUES ($1,$2,$3,$4)`,
        [actor, newlyFulfilled ? "fulfill" : "tracking", id, { shipment }],
      );
      return {
        trackingEmailQueued: shipment?.emailQueued ?? false,
        newlyQueued,
      };
    });
  }
  async stock(
    variant: string,
    onHand: number,
    expected: { onHand: number; reserved: number } | null,
    actor: string,
  ) {
    if (!Number.isSafeInteger(onHand) || onHand < 0 || onHand > 1000000)
      throw new OperationError(
        400,
        "Choose a whole stock quantity from 0 to 1,000,000.",
      );
    return this.db.transaction(async (db) => {
      // The primary key also serializes first-time stock creation against checkout.
      const inserted = await db.query(
        `INSERT INTO ${this.schema}.stock(variant_id,on_hand) VALUES($1,$2) ON CONFLICT DO NOTHING RETURNING variant_id`,
        [variant, onHand],
      );
      const row = (
        await db.query(
          `SELECT on_hand,reserved FROM ${this.schema}.stock WHERE variant_id=$1 FOR UPDATE`,
          [variant],
        )
      ).rows[0];
      if (
        (inserted.rowCount && expected) ||
        (!inserted.rowCount &&
          (!expected ||
            row.on_hand !== expected.onHand ||
            row.reserved !== expected.reserved))
      )
        throw new OperationError(
          409,
          "Stock changed. Refresh before saving again.",
        );
      if (onHand < row.reserved)
        throw new OperationError(
          409,
          "Stock cannot be lower than the reserved quantity.",
        );
      await db.query(
        `UPDATE ${this.schema}.stock SET on_hand=$2 WHERE variant_id=$1`,
        [variant, onHand],
      );
      await db.query(
        `INSERT INTO ${this.schema}.owner_audit(actor,action,reference,details) VALUES($1,'stock',$2,$3)`,
        [
          actor,
          variant,
          JSON.stringify({
            before: inserted.rowCount ? null : row.on_hand,
            after: onHand,
            reserved: row.reserved,
          }),
        ],
      );
    });
  }
}
