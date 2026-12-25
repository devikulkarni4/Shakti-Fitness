import Link from "next/link";

/** Raised arms around a head, each pair reaching higher than the last. */
function Rising() {
  return (
    <svg className="rising" viewBox="0 0 320 190" aria-hidden="true">
      <circle cx={160} cy={62} r={27} fill="#e8963a" />
      <g fill="none" strokeWidth={26}>
        <path d="M109 78V83A51 51 0 0 0 211 83V78" stroke="#c9577a" />
        <path d="M79 48V83A81 81 0 0 0 241 83V48" stroke="#8e3d63" />
        <path d="M49 14V83A111 111 0 0 0 271 83V14" stroke="#5b2a4c" />
      </g>
    </svg>
  );
}

/** What Shakti means and why it exists, before it asks her anything. */
export function WelcomeScreen() {
  return (
    <main className="welcome">
      <section className="entry">
        <Link className="quiet" href="/signin">Log in</Link>
        <h1>Shakti</h1>
        <p className="says"><span lang="hi">शक्ति</span> <span aria-hidden="true">/ˈʃʌk.ti/</span> <i>noun</i></p>
        <ol>
          <li>strength</li>
          <li>power</li>
          <li>something you already have</li>
        </ol>
        <Rising />
      </section>
      <section className="promise">
        <h2>Know your strength. Then build it.</h2>
        <p className="soft">Guided strength training at home, made for women in midlife and beyond.</p>
      </section>
      <section className="why">
        <h2>Why now</h2>
        <figure className="research">
          <blockquote>
            Muscle strength peaks around age 30 to 35. After that, power and performance decline <b>&ldquo;slowly and linearly at first, and then faster after age 65 for women.&rdquo;</b>
          </blockquote>
          <figcaption className="minor"><a href="https://www.nia.nih.gov/news/how-can-strength-training-build-healthier-bodies-we-age" target="_blank" rel="noreferrer">National Institute on Aging</a></figcaption>
        </figure>
        <h2>What you can count on</h2>
        <ul>
          <li>Built on published strength guidance.</li>
          <li>Your answers stay in this browser. No camera.</li>
          <li>You see your full result before you log in or pay.</li>
        </ul>
      </section>
      <div className="deal">
        <Link className="primary" href="/about">Get my strength score</Link>
        <p className="minor">Your result is free. Plus is $24.99 every 12 weeks.</p>
      </div>
    </main>
  );
}
