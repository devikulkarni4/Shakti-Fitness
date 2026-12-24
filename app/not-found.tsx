import Link from "next/link";

export default function NotFound() {
  return (
    <main className="stopped">
      <h1>This page isn&apos;t here</h1>
      <p>The link may be old. Everything else is still in place.</p>
      <Link className="primary" href="/">Go to the start</Link>
    </main>
  );
}
