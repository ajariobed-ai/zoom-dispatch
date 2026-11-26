export const deliveryPrices = {
  ring: { service: "Same-day delivery within Ring Road", fee: 1500 },
  city: { service: "Across Benin City", fee: 2500 },
  vendor: { service: "Vendor batch pickup", fee: 800 },
} as const;

export function naira(amount: number) {
  return "₦" + amount.toLocaleString("en-NG");
}
