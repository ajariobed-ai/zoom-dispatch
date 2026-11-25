"use client";

import { useRef, useState } from "react";
import { TrackingView } from "@/components/zoom-ui/tracking-view";
import { lookupOrder } from "./action";
import type { TrackingState } from "@/lib/tracking";

export function TrackingForm() {
  const [code, setCode] = useState("");
  const [state, setState] = useState<TrackingState>({ status: "idle" });
  const lookupPending = useRef(false);

  function changeCode(value: string) {
    setCode(value);
    setState({ status: "idle" });
  }

  async function submit() {
    if (lookupPending.current || !code.trim()) return;
    lookupPending.current = true;
    setState({ status: "loading" });
    try {
      setState(await lookupOrder(code));
    } catch {
      setState({ status: "error", message: "We couldn’t reach dispatch. Check your connection and try again." });
    } finally {
      lookupPending.current = false;
    }
  }

  return <TrackingView code={code} state={state} onCodeChange={changeCode} onSubmit={submit} />;
}
