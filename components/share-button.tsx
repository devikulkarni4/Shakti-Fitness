"use client";

import { useState } from "react";

/** Opens the phone's own share menu. It shares her words and a link to the start page, and only if she sends them. */
export function ShareButton({ words }: { words: string }) {
  const [note, setNote] = useState("");
  async function share() {
    const text = `${words} Try the free strength test:`;
    const url = `${window.location.origin}/`;
    try {
      if (navigator.share) return await navigator.share({ text, url });
      await navigator.clipboard.writeText(`${text} ${url}`);
      setNote("Copied. Paste it to a friend.");
    } catch (error) {
      if ((error as Error).name !== "AbortError") setNote("Sharing isn't available here.");
    }
  }
  return (
    <div className="share">
      <button type="button" className="quiet minor" onClick={share}>Share my progress</button>
      <p className="minor" aria-live="polite">{note}</p>
    </div>
  );
}
