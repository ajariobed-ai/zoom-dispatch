export const deliveryPrices = {
  ring: { service: "Same-day delivery within Ring Road" },
  city: { service: "Across Benin City" },
  vendor: { service: "Vendor batch pickup", fee: 800 },
} as const;

export const parcelSizes = ["small", "large"] as const;
export const parcelPrices = {
  small: { label: "Small", fee: 1500, example: "Phone, documents, or a rolled banner." },
  large: { label: "Large", fee: 6000, example: "A fridge or one piece of furniture." },
} as const;

export function suggestParcelSize(description: string): keyof typeof parcelPrices | null {
  if (/\b(?:fridges?|refrigerators?|freezers?|furniture|sofas?|couches?|mattress(?:es)?|wardrobes?)\b/i.test(description)) return "large";
  if (/\b(?:phones?|smartphones?|documents?|envelopes?|rolled\s+banners?)\b/i.test(description)) return "small";
  return null;
}

export function naira(amount: number) {
  return "₦" + amount.toLocaleString("en-NG");
}
