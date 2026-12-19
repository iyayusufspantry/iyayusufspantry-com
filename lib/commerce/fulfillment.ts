export const localDeliveryZip = "77578";
export const localDeliveryMinimumCents = 4000;

export const fulfillmentOptions = {
  shipping: { label: "Standard shipping" },
  pickup: {
    label: "Free local pickup",
    detail:
      "Manvel, TX 77578 · Fridays and Saturdays, 10 am–6 pm Central. The pantry will email the exact address and arrange pickup after you order.",
  },
  "local-delivery": {
    label: "Free local delivery",
    detail:
      "ZIP 77578 · $40 merchandise minimum · Sundays and Mondays, 10 am–6 pm Central.",
  },
} as const;

export type FulfillmentMethod = keyof typeof fulfillmentOptions;

export function isLocalDeliveryZip(value: string) {
  return /^77578(?:-\d{4})?$/.test(value);
}

export function shippingCentsFor(
  subtotalCents: number,
  fulfillment: FulfillmentMethod,
  live: boolean,
) {
  return live && fulfillment === "shipping" && subtotalCents < 6000 ? 699 : 0;
}
