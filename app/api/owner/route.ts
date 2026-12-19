import { requireOwner } from "@/lib/owner-auth";
import { payments } from "@/lib/payments/runtime";
import { OwnerStore } from "@/lib/payments/owner-store";
import { operations } from "@/lib/operations/runtime";
import { json, jsonInput, operationFailure } from "@/lib/operations/http";
import {
  OperationError,
  requestId,
  textField,
} from "@/lib/operations/validation";
import { getContent } from "@/lib/content/server";
import { sampleStock } from "@/lib/commerce/sample";
import { queueShipmentNotification } from "@/lib/payments/notifications";
import { dispatchMailAfterResponse } from "@/lib/operations/dispatch";
import {
  checkoutPaused,
  setCheckoutPaused,
} from "@/lib/payments/checkout-controls";

export const runtime = "nodejs";
export async function GET(request: Request) {
  try {
    await requireOwner();
    const { searchParams } = new URL(request.url);
    const page = Number(searchParams.get("page") || 0);
    if (!Number.isSafeInteger(page) || page < 0 || page > 10000)
      throw new OperationError(400, "Invalid page.");
    const { pool, config } = payments();
    const [checkout, communication, content, ordersPaused] = await Promise.all([
      new OwnerStore(pool, config.schema).overview(
        page,
        searchParams.get("showCancelled") === "true",
      ),
      operations().overview(),
      getContent(),
      checkoutPaused(pool, config.schema),
    ]);
    const samples = config.live ? {} : sampleStock(content.variants);
    const stock = content.variants
      .filter((v) => v.active)
      .map((v) => {
        const existing = checkout.stock.find((s) => s.variant_id === v.id);
        return {
          variant_id: v.id,
          name: `${content.products.find((p) => p.slug === v.productSlug)?.name || v.productSlug} · ${v.size} · ${v.dietary}`,
          on_hand: existing?.on_hand ?? samples[v.id]?.onHand ?? 0,
          reserved: existing?.reserved ?? 0,
          initialized: !!existing,
        };
      });
    return json({
      ...checkout,
      stock,
      ...communication,
      page,
      mode: config.mode,
      ordersPaused,
    });
  } catch (error) {
    return operationFailure(error);
  }
}
export async function POST(request: Request) {
  try {
    const actor = await requireOwner();
    const body = await jsonInput(request);
    if (body.action === "handle-message") {
      await operations().handleMessage(requestId(body.id));
    } else {
      const { pool, config } = payments();
      const store = new OwnerStore(pool, config.schema);
      if (body.action === "fulfill" || body.action === "save-tracking") {
        const fulfill = body.action === "fulfill";
        const hasTracking = !fulfill || !!body.carrier || !!body.trackingNumber;
        const tracking = hasTracking
          ? {
              carrier: textField(body.carrier, "Carrier", 1, 100),
              trackingNumber: textField(
                body.trackingNumber,
                "Tracking number",
                1,
                100,
              ),
            }
          : undefined;
        const { trackingEmailQueued, newlyQueued } = await store.fulfill(
          requestId(body.id),
          actor,
          {
            fulfill,
            tracking,
            enqueue:
              config.live && tracking && (fulfill || body.notify === true)
                ? queueShipmentNotification
                : undefined,
          },
        );
        if (newlyQueued) dispatchMailAfterResponse();
        return json({ saved: true, trackingEmailQueued });
      } else if (body.action === "pause-orders") {
        if (typeof body.paused !== "boolean")
          throw new OperationError(400, "Choose whether to pause orders.");
        await setCheckoutPaused(pool, config.schema, body.paused, actor);
      } else if (body.action === "stock") {
        const { variants } = await getContent();
        if (
          typeof body.variant !== "string" ||
          !variants.some((v) => v.active && v.id === body.variant)
        )
          throw new OperationError(400, "Unknown product variant.");
        const previous = body.expected as {
          onHand: number;
          reserved: number;
        } | null;
        if (
          previous !== null &&
          (!previous ||
            !Number.isSafeInteger(previous.onHand) ||
            !Number.isSafeInteger(previous.reserved))
        )
          throw new OperationError(400, "Invalid stock reference.");
        await store.stock(body.variant, body.onHand as number, previous, actor);
      } else throw new OperationError(400, "Unknown owner action.");
    }
    return json({ saved: true });
  } catch (error) {
    return operationFailure(error);
  }
}
