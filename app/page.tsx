import Link from "next/link";

export default function Home() {
  return (
    <main className="home">
      <h1>Shakti</h1>
      <p>Get stronger at home with a chair, a counter and two water bottles.</p>
      <Link className="primary" href="/workout">Try one chair stand set</Link>
    </main>
  );
}
