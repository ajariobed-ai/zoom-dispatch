import { z } from "zod";

export const orderStatuses = [
  "order_received", "rider_assigned", "picked_up", "on_the_way", "delivered", "failed",
] as const;

export type OrderStatus = (typeof orderStatuses)[number];

export const statusLabels: Record<OrderStatus, string> = {
  order_received: "Order received",
  rider_assigned: "Rider assigned",
  picked_up: "Picked up",
  on_the_way: "On the way",
  delivered: "Delivered",
  failed: "Failed",
};

export const nextStatuses: Record<OrderStatus, readonly OrderStatus[]> = {
  order_received: ["rider_assigned", "failed"],
  rider_assigned: ["picked_up", "failed"],
  picked_up: ["on_the_way", "failed"],
  on_the_way: ["delivered", "failed"],
  delivered: [],
  failed: [],
};

export const addressAreas = ["Ring Road", "GRA", "Airport Road", "Ugbowo", "New Benin", "Ikpoba Hill", "Sakponba", "Ekenwan", "Other area"] as const;

export const addressSchema = z.object({
  area: z.enum(addressAreas, { error: "Select an area." }),
  otherArea: z.string().trim().max(100),
  street: z.string().trim().min(2, "Enter the street and house number, if available.").max(200),
  landmark: z.string().trim().min(2, "Enter the nearest landmark.").max(150),
  landmarkDescription: z.string().trim().min(10, "Add detailed directions to help the rider find this location.").max(250),
  phone: z.string().trim().transform((value) => value.replace(/[\s()-]/g, ""))
    .pipe(z.string().regex(/^\+?\d{10,15}$/, "Enter a phone number with 10 to 15 digits.")),
}).refine((address) => address.area !== "Other area" || address.otherArea.length >= 2, {
  path: ["otherArea"],
  message: "Enter the area name.",
}).transform(({ area, otherArea, ...details }) => ({
  area: area === "Other area" ? otherArea : area,
  ...details,
}));

export type DispatchAddress = z.output<typeof addressSchema>;

export function addressSummary(address: DispatchAddress) {
  return [
    `${address.street}, ${address.area}`,
    `Landmark: ${address.landmark}${address.landmarkDescription ? ` (${address.landmarkDescription})` : ""}`,
    `Contact: ${address.phone}`,
  ].filter(Boolean).join("\n");
}
