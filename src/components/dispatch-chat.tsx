"use client";

import { DispatchContact } from "@/components/dispatch-contact";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";

const publicChatRoutes = ["/", "/track", "/support", "/vendors/signup"];
function getHostedWebchatUrl(value?: string) {
  if (!value) return null;

  try {
    const page = new URL(value);
    if (
      page.origin !== "https://cdn.botpress.cloud" ||
      !/^\/webchat\/v\d+\.\d+(?:\.\d+)?\/shareable\.html$/.test(page.pathname)
    ) return null;

    const config = new URL(page.searchParams.get("configUrl") ?? "");
    if (config.origin !== "https://files.bpcontent.cloud" || !config.pathname.endsWith(".json")) {
      return null;
    }

    const embed = new URL(page.pathname, page.origin);
    embed.searchParams.set("configUrl", config.href);
    return embed.href;
  } catch {
    return null;
  }
}

export function DispatchChat({ webchatUrl }: { webchatUrl?: string }) {
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const [hasOpened, setHasOpened] = useState(false);

  const hostedWebchat = getHostedWebchatUrl(webchatUrl);
  if (!hostedWebchat || !publicChatRoutes.includes(pathname)) {
    return null;
  }

  return (
    <>
      <button
        type="button"
        className="dispatch-chat-launcher"
        aria-label="Chat with Zoom Dispatch Support"
        aria-haspopup="dialog"
        aria-controls="dispatch-chat-panel"
        title="Chat with Zoom Dispatch Support"
        onClick={() => {
          dialog.current?.showModal();
          setHasOpened(true);
        }}
      >
        <svg aria-hidden="true" width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 4.5h16a1.5 1.5 0 0 1 1.5 1.5v10a1.5 1.5 0 0 1-1.5 1.5H9l-4.5 3v-3H4A1.5 1.5 0 0 1 2.5 16V6A1.5 1.5 0 0 1 4 4.5Z" />
          <path d="M7.5 11h.01m4.49 0h.01m4.49 0h.01" strokeWidth="2.6" />
        </svg>
      </button>
      <dialog
        ref={dialog}
        id="dispatch-chat-panel"
        className="dispatch-chat"
        aria-labelledby="dispatch-chat-title"
      >
        <header className="dispatch-chat-header">
          <div>
            <h2 id="dispatch-chat-title">Zoom Dispatch Support</h2>
            <p>For tracking, share only your Zoom Dispatch order code. Keep addresses and payment details private.</p>
          </div>
          <button type="button" onClick={() => dialog.current?.close()}>Close</button>
        </header>
        {hasOpened && (
          <div className="dispatch-chat-webchat">
            <iframe
              src={hostedWebchat}
              title="Zoom Dispatch support chat"
              referrerPolicy="strict-origin-when-cross-origin"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
            />
          </div>
        )}
        <div className="dispatch-chat-contact">
          <Link href="/track" onClick={() => dialog.current?.close()}>Track an order</Link>
          <Link href="/support" onClick={() => dialog.current?.close()}>Enquire or report a problem</Link>
          <DispatchContact />
        </div>
      </dialog>
    </>
  );
}
