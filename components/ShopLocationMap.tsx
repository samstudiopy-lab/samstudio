const SHOP_LOCATION_QUERY = "XQ3Q%2B9P%20Puducherry";

export const SHOP_LOCATION_MAP_URL = `https://www.google.com/maps/search/?api=1&query=${SHOP_LOCATION_QUERY}`;

export function ShopLocationMap({ className }: { className: string }) {
  return (
    <iframe
      title="SAM Studio shop location: XQ3Q+9P Puducherry"
      src={`https://maps.google.com/maps?q=${SHOP_LOCATION_QUERY}&output=embed`}
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
      className={className}
    />
  );
}
