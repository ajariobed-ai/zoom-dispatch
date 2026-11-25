"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";

const publicChatRoutes = ["/", "/track", "/enquire", "/vendors/signup"];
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
          <Link href="/enquire" onClick={() => dialog.current?.close()}>Enquire or report a problem</Link>
          <a href="tel:+2348038093392">Call 0803 809 3392</a>
        </div>
      </dialog>
    </>
  );
}
