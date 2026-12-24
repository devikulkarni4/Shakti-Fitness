import Link from "next/link";
import { Demo } from "../components/demo";
import type { Shown } from "../components/demo";

const SHOWN: Shown[] = [
  { pose: "standAndPress" },
  { pose: "counterPushUp", startsWith: "return" },
  { pose: "chairStand" },
  { pose: "heelRaise" },
];

export default function Welcome() {
  return (
    <main className="welcome">
      <Demo shown={SHOWN} />
      <div className="promise">
        <p className="brand">Shakti</p>
        <h1>Get stronger at home in about 14 minutes</h1>
        <p>
          Guided strength training for women in midlife and beyond. All you need is a chair, a
          counter and two water bottles.
        </p>
        <Link className="primary" href="/health">Get started</Link>
        <p className="price">Free to start. Plus is $24.99 every 12 weeks.</p>
      </div>
    </main>
  );
}
