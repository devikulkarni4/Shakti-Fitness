"use client";

import { useRef, useState } from "react";
import { womenAged } from "../lib/good-level";
import type { Age } from "../lib/good-level";
import { drawResult } from "../lib/result-picture";
import type { Score } from "../lib/strength-score";
import { Icon } from "./icons";

type Props = { score: Score; age: Age; sample: boolean };
type Stage = "ask" | "saved" | "failed";

/** Asks for her email, then saves her result as a picture. The email is a demo: it is not kept or sent. */
export function DownloadResult({ score, age, sample }: Props) {
  const popup = useRef<HTMLDialogElement>(null);
  const [stage, setStage] = useState<Stage>("ask");

  function open() {
    setStage("ask");
    const dialog = popup.current!;
    // On a laptop the app sits in a phone frame, so the pop-up is centered on that and not on the window.
    const app = dialog.closest(".app")!.getBoundingClientRect();
    dialog.style.left = `${app.left + app.width / 2}px`;
    dialog.style.maxWidth = `${app.width - 32}px`;
    dialog.showModal();
  }

  function save() {
    const date = new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
    drawResult({ score, women: womenAged(age), date, sample }).toBlob((blob) => {
      if (!blob) return setStage("failed");
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "shakti-strength-result.png";
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
      setStage("saved");
    });
  }

  return (
    <>
      <button type="button" className="secondary filled" onClick={open}><Icon name="download" />Download my result</button>
      <dialog ref={popup} className="popup" aria-labelledby="download-title">
        <button type="button" className="round-button" aria-label="Close" onClick={() => popup.current?.close()}><Icon name="close" /></button>
        <h2 id="download-title" aria-live="polite">{stage === "saved" ? "Your result is saved" : "Where should we send it?"}</h2>
        {stage === "saved" ? (
          <>
            <p className="soft">Look for shakti-strength-result.png in your downloads.</p>
            <button type="button" className="primary" onClick={() => popup.current?.close()}>Done</button>
          </>
        ) : (
          <form onSubmit={(event) => {
            event.preventDefault();
            save();
          }}>
            <p className="soft">We&apos;ll email you a copy, and download one now.</p>
            <label className="field">Email<input type="email" name="email" required autoComplete="email" placeholder="you@example.com" /></label>
            <p className="demo-note"><b>Demo.</b> Your email isn&apos;t saved or sent.</p>
            {stage === "failed" && <p role="alert">That didn&apos;t work. Please try again.</p>}
            <button type="submit" className="primary">Download</button>
          </form>
        )}
      </dialog>
    </>
  );
}
