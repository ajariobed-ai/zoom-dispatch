import { OpenAccountOnArrival } from "./account-popup";

export type AccountQuery = { account?: string; profile?: string; next?: string; created?: string };

export function AccountArrival({ query, booking }: {query: AccountQuery; booking?: boolean}) {
  if (query.account !== "sign-in" && query.account !== "sign-up") return null;
  const profile = query.profile === "client" || query.profile === "vendor" || query.profile === "admin" ? query.profile : undefined;
  return <OpenAccountOnArrival mode={query.account} profile={profile} booking={booking} created={query.created === "1"} />;
}
