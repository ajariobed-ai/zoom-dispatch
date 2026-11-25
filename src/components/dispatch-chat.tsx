"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";

const publicChatRoutes = ["/", "/track", "/enquire", "/vendors/signup"];

export function DispatchChat({ agentId }: { agentId?: string }) {
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const [hasOpened, setHasOpened] = useState(false);

  if (!agentId || !/^[a-zA-Z0-9_-]+$/.test(agentId) || !publicChatRoutes.includes(pathname)) {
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
          <iframe
            src={`https://www.chatbase.co/chatbot-iframe/${agentId}`}
            title="Zoom Dispatch support chat"
            referrerPolicy="strict-origin-when-cross-origin"
          />
        )}
        <div className="dispatch-chat-contact">
          <Link href="/enquire" onClick={() => dialog.current?.close()}>Enquire or report a problem</Link>
          <a href="tel:+2348038093392">Call 0803 809 3392</a>
        </div>
      </dialog>
    </>
  );
}
