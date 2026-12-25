import Link from "next/link";
import { SOURCES } from "../lib/good-level";
import { Icon } from "./icons";

/** Women's averages in the 2021 study that the good level for legs comes from. */
const AVERAGES: [ages: string, stands: number][] = [["51 to 60", 18.4], ["61 to 70", 16.3], ["71 and over", 13.7]];
const MOST = AVERAGES[0][1];

/** Why Shakti exists, before it asks her anything. */
export function WhyScreen() {
  return (
    <main className="step roomy">
      <Link className="round-button" href="/" aria-label="Back"><Icon name="back" /></Link>
      <h1>Strength slips away quietly</h1>
      <p className="soft">Women tend to lose strength with age, and it&apos;s easy to miss. That&apos;s why we made Shakti.</p>
      <div className="card panel">
        <h2>Chair stands in 30 seconds</h2>
        <ul className="averages">
          {AVERAGES.map(([ages, stands]) => (
            <li key={ages}><span>{ages}</span><i style={{ width: `${(stands / MOST) * 100}%` }} /><b>{Math.round(stands)}</b></li>
          ))}
        </ul>
        <p className="minor">Women&apos;s averages by age. <a href={SOURCES[0].link!} target="_blank" rel="noreferrer">See the study</a></p>
      </div>
      <p>Are you above or below the good level for your age? Once you know, you know what to build.</p>
      <Link className="primary" href="/about">Take the test</Link>
      <p className="minor centered">About five minutes. Your result is free.</p>
    </main>
  );
}
