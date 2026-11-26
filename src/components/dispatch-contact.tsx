export function DispatchContact({ className = "font-semibold underline" }: { className?: string }) {
  return (
    <>
      <a className={className} href="tel:+2349114053936">Call 0911 405 3936</a>{" "}
      <a className={className} href="https://wa.me/2349114053936">Chat on WhatsApp</a>
    </>
  );
}
