import type { OrderStatus } from "./dispatch";

export function parseOrderCode(input: unknown) {
  if (typeof input !== "string" || input.length > 64) return null;
  const code = input.trim().toUpperCase();
  return /^ZD-[0-9A-F]{20}$/.test(code) ? code : null;
}

export type TrackingResult = {
  orderCode: string;
  currentStatus: OrderStatus;
  reachedStages: OrderStatus[];
  lastUpdatedAt: string;
};

export type TrackingState =
  | { status: "idle" | "loading" | "invalid_format" | "unknown" }
  | { status: "found"; result: TrackingResult }
  | { status: "error"; message: string };

export type TrackingViewProps = {
  code: string;
  state: TrackingState;
  refreshNotice: string;
  onCodeChange: (code: string) => void;
  onSubmit: () => void;
};
