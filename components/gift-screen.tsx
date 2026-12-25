"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { PLANS } from "../lib/plans";
import { Choices } from "./choices";
import { Figure } from "./figure";
import { Icon } from "./icons";

const FOR = {
  loved: { name: "Someone I love", card: "Twelve weeks of feeling strong. From me to you." },
  retiring: { name: "A retiring coworker", card: "You looked after us. Now a little time for you." },
} as const;
type For = keyof typeof FOR;

export function GiftScreen() {
  const router = useRouter();
  const [who, setWho] = useState<For>("loved");
  const [sent, setSent] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (sent) heading.current?.focus(); }, [sent]);

  if (sent) {
    return (
      <main className="stopped">
        <h1 ref={heading} tabIndex={-1}>Your gift is ready</h1>
        <p><b>This was a demo.</b> Nothing was charged or sent.</p>
        <p>She would get a link to open whenever she likes. After 12 weeks it simply ends: no bill, and she keeps the free plan.</p>
        <Link className="primary" href="/home">Go to Home</Link>
      </main>
    );
  }

  return (
    <main className="step">
      <button type="button" className="round-button" aria-label="Back" onClick={() => router.back()}><Icon name="back" /></button>
      <h1>Give 12 weeks of strength</h1>
      <Choices
        question="Who is it for?"
        options={(Object.keys(FOR) as For[]).map((id) => [id, FOR[id].name] as const)}
        chosen={who}
        onChoose={setWho}
      />
      <div className="gift card">
        <Figure move="standAndPress" position={1} />
        <p><b>{FOR[who].card}</b><span className="minor">Shakti Plus, 12 weeks</span></p>
      </div>
      <dl className="order card">
        <div className="today"><dt>One payment</dt><dd>{PLANS.twelveWeeks.price}</dd></div>
        <div><dt>Renews</dt><dd>Never</dd></div>
      </dl>
      <p className="minor">For a team, one order could cover every retirement in the year.</p>
      <p className="demo-note"><b>Demo payment.</b> No card needed. Nothing will be charged or sent.</p>
      <button type="button" className="primary" onClick={() => setSent(true)}>Finish the demo gift</button>
    </main>
  );
}
