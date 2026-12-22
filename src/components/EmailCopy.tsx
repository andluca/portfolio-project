"use client";

import { useState, useSyncExternalStore } from "react";

type Labels = { copyEmail: string; copied: string };

/** The clipboard API doesn't appear or vanish while the page is open, so nothing to subscribe to. */
const subscribeNever = () => () => {};
const hasClipboard = () => typeof navigator !== "undefined" && Boolean(navigator.clipboard);

/** The address as plain text, plus a copy button once JS runs and the clipboard is available. */
export function EmailCopy({ email, labels }: { email: string; labels: Labels }) {
  // False on the server and without JS, so the button never renders where it can't work.
  const canCopy = useSyncExternalStore(subscribeNever, hasClipboard, () => false);
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
    } catch {
      // Permission denied: the address is still on screen to copy by hand.
    }
  }

  return (
    <span className="inline-flex flex-wrap items-center gap-3">
      <span className="font-mono">{email}</span>
      {canCopy && (
        <button type="button" onClick={copy} className="border border-current px-2 py-1 font-pixel text-xs">
          {labels.copyEmail}
        </button>
      )}
      <span role="status" className="text-sm">
        {copied ? labels.copied : ""}
      </span>
    </span>
  );
}
