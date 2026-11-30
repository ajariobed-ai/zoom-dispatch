"use client";

import { DispatchContact } from "@/components/dispatch-contact";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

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
  const seenSupportHints = useRef(new Set<string>());
  const [hasOpened, setHasOpened] = useState(false);
  const [supportHintPath, setSupportHintPath] = useState<string | null>(null);

  const hostedWebchat = getHostedWebchatUrl(webchatUrl);
  const showLauncher = Boolean(hostedWebchat) && publicChatRoutes.includes(pathname);

  useEffect(() => {
    const seenHints = seenSupportHints.current;
    if (!showLauncher || seenHints.has(pathname)) return;

    let scrollPause: number | undefined;
    let hideHint: number | undefined;

    function onScroll() {
      window.clearTimeout(scrollPause);
      scrollPause = window.setTimeout(() => {
        window.removeEventListener("scroll", onScroll);
        if (seenHints.has(pathname)) return;

        seenHints.add(pathname);
        setSupportHintPath(pathname);
        hideHint = window.setTimeout(() => setSupportHintPath(null), 2400);
      }, 180);
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(scrollPause);
      window.clearTimeout(hideHint);
      if (hideHint !== undefined) {
        setSupportHintPath((current) => current === pathname ? null : current);
      }
    };
  }, [pathname, showLauncher]);

  if (!hostedWebchat || !showLauncher) {
    return null;
  }

  return (
    <>
      <button
        type="button"
        className="dispatch-chat-launcher"
        aria-label="Support"
        aria-haspopup="dialog"
        aria-controls="dispatch-chat-panel"
        onClick={() => {
          dialog.current?.showModal();
          setHasOpened(true);
          seenSupportHints.current.add(pathname);
          setSupportHintPath(null);
        }}
      >
        <span className="dispatch-support-headset" aria-hidden="true">
          <span className="dispatch-support-headset-band" />
          <span className="dispatch-support-headset-mic" />
        </span>
        <span
          className="dispatch-support-hint"
          data-visible={supportHintPath === pathname}
          aria-hidden="true"
        >
          Support
        </span>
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
              allow="microphone 'src'"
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
