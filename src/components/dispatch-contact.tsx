export function DispatchContact({ className = "font-semibold underline", compact = false }: { className?: string; compact?: boolean }) {
  return (
    <>
      <a className={className} href="tel:+2349114053936">{compact ? "Call" : "Call 0911 405 3936"}</a>{" "}
      <a className={className} href="https://wa.me/2349114053936">{compact ? "WhatsApp" : "Chat on WhatsApp"}</a>
    </>
  );
}
