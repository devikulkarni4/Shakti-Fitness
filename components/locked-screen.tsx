import Link from "next/link";

/** What a free user sees when a free limit is used up. */
export function LockedScreen({ title, children }: { title: string; children: string }) {
  return (
    <main className="stopped">
      <h1>{title}</h1>
      <p>{children}</p>
      <Link className="primary" href="/plans">See Plus</Link>
      <Link className="secondary" href="/home">Back to Home</Link>
    </main>
  );
}
