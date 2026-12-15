import Link from 'next/link';

export function CtaBand({ title = 'Tell us what you want to achieve. We’ll map the next steps.', text = 'A free 30-minute discovery call. No hard sell, just a clear view of what would help most.', cta = 'Book a Free Discovery Call', href = '/contact/' }: { title?: string; text?: string; cta?: string; href?: string }) {
  return (
    <section className="section-sm">
      <div className="container">
        <div className="cta-band on-dark">
          <div>
            <h2>{title}</h2>
            <p>{text}</p>
          </div>
          <Link href={href} className="btn btn-accent" data-cta="cta-band">
            {cta}
          </Link>
        </div>
      </div>
    </section>
  );
}
