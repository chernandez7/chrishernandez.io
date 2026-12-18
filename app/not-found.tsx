import Link from "next/link";

export const metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <section className="read">
      <p className="stamp">404</p>
      <h1>Page not found.</h1>
      <p>There’s no public page at this address.</p>
      <Link href="/writing/">Back to writing</Link> · <Link href="/">Home</Link>
    </section>
  );
}
