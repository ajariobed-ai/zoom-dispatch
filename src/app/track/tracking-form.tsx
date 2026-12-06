"use client";

import { useEffect, useRef, useState } from "react";
import { TrackingView } from "@/components/zoom-ui/tracking-view";
import { lookupOrder } from "./action";
import { parseOrderCode, type TrackingState } from "@/lib/tracking";

export function TrackingForm() {
  const [code, setCode] = useState("");
  const [state, setState] = useState<TrackingState>({ status: "idle" });
  const [refreshNotice, setRefreshNotice] = useState("");
  const manualLookupPending = useRef(false);
  const backgroundRefreshPending = useRef(false);

  function changeCode(value: string) {
    setCode(value);
    setState({ status: "idle" });
    setRefreshNotice("");
  }

  async function submit() {
    if (manualLookupPending.current || !code.trim()) return;
    const normalizedCode = parseOrderCode(code);
    if (!normalizedCode) {
      setState({ status: "invalid_format" });
      return;
    }
    manualLookupPending.current = true;
    setRefreshNotice("");
    setState({ status: "loading" });
    try {
      setState(await lookupOrder(normalizedCode));
    } catch {
      setState({ status: "error", message: "We couldn’t reach dispatch. Check your connection and try again." });
    } finally {
      manualLookupPending.current = false;
    }
  }

  const activeOrderCode = state.status === "found"
    && state.result.currentStatus !== "delivered"
    && state.result.currentStatus !== "failed"
    && parseOrderCode(code) === state.result.orderCode
    ? state.result.orderCode
    : null;

  useEffect(() => {
    if (!activeOrderCode) return;
    let active = true;

    const refresh = async () => {
      if (!active || document.visibilityState !== "visible" || manualLookupPending.current || backgroundRefreshPending.current) return;
      backgroundRefreshPending.current = true;
      try {
        const next = await lookupOrder(activeOrderCode);
        if (!active) return;
        if (next.status === "found") {
          setState(current => {
            if (current.status !== "found") return next;
            const previous = current.result;
            const refreshed = next.result;
            const sameStages = previous.reachedStages.length === refreshed.reachedStages.length
              && previous.reachedStages.every((stage, index) => stage === refreshed.reachedStages[index]);
            return previous.orderCode === refreshed.orderCode
              && previous.currentStatus === refreshed.currentStatus
              && previous.lastUpdatedAt === refreshed.lastUpdatedAt
              && sameStages
              ? current
              : next;
          });
          setRefreshNotice("");
        } else {
          setRefreshNotice("We couldn’t refresh just now. Showing the last saved stage; we’ll try again.");
        }
      } catch {
        if (active) setRefreshNotice("We couldn’t refresh just now. Showing the last saved stage; we’ll try again.");
      } finally {
        backgroundRefreshPending.current = false;
      }
    };

    const timer = window.setInterval(() => void refresh(), 15_000);
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      active = false;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [activeOrderCode]);

  return <TrackingView code={code} state={state} refreshNotice={refreshNotice} onCodeChange={changeCode} onSubmit={submit} />;
}
