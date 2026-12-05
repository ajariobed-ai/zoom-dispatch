const recordedDate = new Intl.DateTimeFormat("en-NG", {
  dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Lagos",
});

export type PickupProofSummary = { recorded_at: string | Date };

export function PickupProofView({ orderCode, proof }: { orderCode: string; proof: PickupProofSummary | null }) {
  if (!proof) return null;
  const recordedAt = proof.recorded_at instanceof Date ? proof.recorded_at : new Date(proof.recorded_at);
  return <section className="owner-card" aria-labelledby="pickup-proof-heading">
    <h2 id="pickup-proof-heading">Proof of pickup</h2>
    <img className="mt-3 max-h-96 max-w-full rounded-xl object-contain"
      src={`/api/pickup-proofs/${encodeURIComponent(orderCode)}`} alt={`Pickup proof for ${orderCode}`} />
    <p className="text-sm">Recorded <time dateTime={recordedAt.toISOString()}>{recordedDate.format(recordedAt)} WAT</time></p>
  </section>;
}
