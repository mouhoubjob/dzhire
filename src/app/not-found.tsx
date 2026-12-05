import Link from "next/link";

export default function NotFound() {
  return (
    <section className="container-page grid min-h-[60dvh] place-items-center py-20 text-center">
      <div>
        <p className="font-display text-7xl font-extrabold text-gradient">404</p>
        <h1 className="mt-4 text-3xl font-extrabold">This page doesn&apos;t exist</h1>
        <p className="mt-3 text-muted">The link may be broken or the page may have moved.</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/" className="btn-primary">Go home</Link>
          <Link href="/ats-checker" className="btn-secondary">Check my CV</Link>
        </div>
      </div>
    </section>
  );
}
