"use client";

import { useState } from "react";

/** Opens the phone's own share menu. Only the words she sees are shared, and only if she sends them. */
export function ShareButton({ words }: { words: string }) {
  const [note, setNote] = useState("");
  async function share() {
    try {
      if (navigator.share) return await navigator.share({ text: words });
      await navigator.clipboard.writeText(words);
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
