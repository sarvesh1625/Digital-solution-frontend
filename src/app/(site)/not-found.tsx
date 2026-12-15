import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="section">
      <div className="container narrow">
        <p className="eyebrow">404</p>
        <h1>We can&apos;t find that page.</h1>
        <p className="lead">It may have moved. Try one of these instead:</p>
        <div className="btn-row">
          <Link href="/" className="btn btn-primary">Home</Link>
          <Link href="/services/" className="btn btn-ghost">Services</Link>
          <Link href="/contact/" className="btn btn-ghost">Contact</Link>
        </div>
      </div>
    </section>
  );
}
