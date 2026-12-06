const recordedDate = new Intl.DateTimeFormat("en-NG", {
  dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Lagos",
});

export type DeliveryProofSummary = {
  method: "photo" | "recipient_confirmation";
  recipient_name: string | null;
  recorded_at: string | Date;
};

export function DeliveryProofView({ orderCode, proof, showPhoto = true }: {
  orderCode: string;
  proof: DeliveryProofSummary | null;
  showPhoto?: boolean;
}) {
  if (!proof) return null;
  if (proof.method === "photo" && !showPhoto) return null;
  const recordedAt = proof.recorded_at instanceof Date ? proof.recorded_at : new Date(proof.recorded_at);
  return <section className="owner-card" aria-labelledby="delivery-proof-heading">
    <h2 id="delivery-proof-heading">Proof of delivery</h2>
    {proof.method === "photo" ? (
      <img className="mt-3 max-h-96 max-w-full rounded-xl object-contain" src={`/api/delivery-proofs/${encodeURIComponent(orderCode)}`} alt={`Delivery proof for ${orderCode}`} />
    ) : (
      <p>Recipient handoff confirmed{proof.recipient_name ? ` by ${proof.recipient_name}` : ""}.</p>
    )}
    <p className="text-sm">Recorded <time dateTime={recordedAt.toISOString()}>{recordedDate.format(recordedAt)} WAT</time></p>
  </section>;
}
