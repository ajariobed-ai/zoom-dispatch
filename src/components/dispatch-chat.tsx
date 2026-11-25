"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";

const publicChatRoutes = ["/", "/track", "/enquire", "/vendors/signup"];
const Webchat = dynamic(() => import("@botpress/webchat").then(({ Webchat }) => Webchat), {
  ssr: false,
  loading: () => <p className="dispatch-chat-loading" role="status">Opening support chat…</p>,
});

const chatConfiguration = {
  botName: "Zoom Dispatch Support",
  botDescription: "Hi, I can help with sending and tracking parcels in Benin City.",
  color: "#174b78",
  themeMode: "light",
  composerPlaceholder: "Ask a general question",
  allowFileUpload: false,
} as const;

export function DispatchChat({ clientId }: { clientId?: string }) {
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const [hasOpened, setHasOpened] = useState(false);

  if (!clientId || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(clientId) || !publicChatRoutes.includes(pathname)) {
    return null;
  }

  return (
    <>
      <button
        type="button"
        className="dispatch-chat-launcher"
        aria-haspopup="dialog"
        onClick={() => {
          dialog.current?.showModal();
          setHasOpened(true);
        }}
      >
        Chat with dispatch
      </button>
      <dialog
        ref={dialog}
        className="dispatch-chat"
        aria-labelledby="dispatch-chat-title"
      >
        <header className="dispatch-chat-header">
          <div>
            <h2 id="dispatch-chat-title">Zoom Dispatch support</h2>
            <p>Ask a general question. Keep order codes and personal details out of chat.</p>
          </div>
          <button type="button" onClick={() => dialog.current?.close()}>Close</button>
        </header>
        {hasOpened && (
          <div className="dispatch-chat-webchat">
            <Webchat
              clientId={clientId}
              configuration={chatConfiguration}
              style={{ width: "100%", height: "100%", border: 0, borderRadius: 0 }}
            />
          </div>
        )}
        <div className="dispatch-chat-contact">
          <Link href="/enquire" onClick={() => dialog.current?.close()}>Enquire or report a problem</Link>
          <a href="tel:+2348038093392">Call 0803 809 3392</a>
        </div>
      </dialog>
    </>
  );
}
