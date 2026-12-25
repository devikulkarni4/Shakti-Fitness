"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { EQUIPMENT } from "../lib/equipment";
import { AGES } from "../lib/good-level";
import { standing, updateJourney, useJourney } from "../lib/journey";
import type { Activity } from "../lib/plan";
import { PLANS } from "../lib/plans";
import { Choices } from "./choices";
import { Icon } from "./icons";
import { SAMPLE_EMAIL } from "./sign-in-screen";
import { TabBar } from "./tab-bar";

const ACTIVITIES: [Activity, string][] = [["rarely", "Rarely"], ["sometimes", "Some days"], ["often", "Most days"]];

type PlanRowProps = { plan: keyof typeof PLANS; until: string | null; canceled: boolean; onChange: (canceled: boolean) => void };

function PlanRow({ plan, until, canceled, onChange }: PlanRowProps) {
  const [asking, setAsking] = useState(false);
  const cancel = useRef<HTMLButtonElement>(null);
  const wasAsking = useRef(false);
  useEffect(() => {
    if (wasAsking.current && !asking) cancel.current?.focus();
    wasAsking.current = asking;
  }, [asking]);
  if (!asking) {
    return (
      <div className="ends">
        <p aria-live="polite">
          <b>{canceled ? `Plus is open until ${until}` : `Plus, ${PLANS[plan].name.toLowerCase()}`}</b>{" "}
          <span className="minor">{canceled ? "Canceled. Nothing more to pay" : "Demo, nothing is charged"}</span>
        </p>
        <button ref={cancel} type="button" className="quiet" onClick={() => (canceled ? onChange(false) : setAsking(true))}>
          {canceled ? "Keep Plus" : "Cancel Plus"}
        </button>
      </div>
    );
  }
  return (
    <div className="cancel" role="group" aria-label="Cancel Plus">
      <p><b>Cancel Plus?</b> It stays open until {until}. After that you keep your score and the free plan.</p>
      <div className="actions">
        <button type="button" className="secondary filled" onClick={() => {
          onChange(true);
          setAsking(false);
        }}>Yes, cancel</button>
        <button type="button" className="secondary filled" autoFocus onClick={() => setAsking(false)}>Keep Plus</button>
      </div>
    </div>
  );
}

export function ProfileScreen() {
  const journey = useJourney();
  const router = useRouter();
  if (!journey) return <main className="score" />;
  const { activity, age, gear, plan } = journey;
  const { score } = standing(journey);
  const lifts = EQUIPMENT.filter(({ id }) => id !== "nothing" && gear.includes(id)).map(({ name }) => name).join(", ");

  return (
    <>
      <main className="score">
        <section className="who">
          <span className="face"><Icon name="profile" /></span>
          <div>
            <h1>Sample member</h1>
            <p className="minor">{SAMPLE_EMAIL}</p>
          </div>
        </section>
        <section className="details">
          <h2>About you</h2>
          <div className="card rows">
            <details className="more">
              <summary><span>Age</span><span className="minor">{AGES.find(({ id }) => id === age)?.name ?? "Not set"}</span></summary>
              <Choices question="How old are you?" options={AGES.map(({ id, name }) => [id, name] as const)} chosen={age} onChoose={(value) => updateJourney({ age: value })} />
            </details>
            <details className="more">
              <summary><span>Active</span><span className="minor">{ACTIVITIES.find(([id]) => id === activity)?.[1] ?? "Not set"}</span></summary>
              <Choices question="How active are you?" options={ACTIVITIES} chosen={activity} onChoose={(value) => updateJourney({ activity: value })} />
            </details>
            <Link className="row" href="/equipment"><span>What I have</span><span className="minor">{lifts || "Nothing yet"}</span></Link>
            {score && <Link className="row" href="/score"><span>Strength score</span><span className="minor">{score.total}{journey.sample && ", sample"}</span></Link>}
          </div>
          <h2>Your plan</h2>
          <div className="card rows">
            {plan === "free" ? (
              <Link className="row" href="/plans"><span>Free</span><span className="minor">See Plus</span></Link>
            ) : (
              <PlanRow plan={plan} until={journey.plusUntil} canceled={journey.canceled} onChange={(canceled) => updateJourney({ canceled })} />
            )}
            <Link className="row" href="/gift"><span>Give Shakti</span><span className="minor">12 weeks</span></Link>
          </div>
          <button type="button" className="secondary" onClick={() => {
            router.push("/");
            updateJourney({ signedIn: false, guest: false });
          }}>Log out</button>
        </section>
      </main>
      <TabBar />
    </>
  );
}
