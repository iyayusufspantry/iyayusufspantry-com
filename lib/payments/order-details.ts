export type CustomerDetails = {
  name?: string | null;
  email?: string | null;
  phone?: string | null;
};

export type ShippingDetails = {
  name?: string | null;
  address?: {
    line1?: string | null;
    line2?: string | null;
    city?: string | null;
    state?: string | null;
    postal_code?: string | null;
    country?: string | null;
  } | null;
};

export type TrackingDetails = {
  carrier: string;
  trackingNumber: string;
};

export type ShipmentDetails = TrackingDetails & {
  emailQueued: boolean;
};

export function shippingAddressLines(details: ShippingDetails | null) {
  const address = details?.address;
  return [
    details?.name,
    address?.line1,
    address?.line2,
    [
      [address?.city, address?.state].filter(Boolean).join(", "),
      address?.postal_code,
    ]
      .filter(Boolean)
      .join(" "),
    address?.country,
  ].filter((part): part is string => Boolean(part));
}
