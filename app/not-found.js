import Link from 'next/link';
import SiteHeader from '@/app/components/SiteHeader';

export default function NotFound() {
  return (
    <main className="site-page not-found-page">
      <SiteHeader />
      <section className="page-content not-found-card" aria-labelledby="not-found-title">
        <span className="not-found-icon" aria-hidden="true">🎁</span>
        <p className="eyebrow">OH NO, THE SNOW HID IT</p>
        <p className="not-found-code">404</p>
        <h1 id="not-found-title">This page is missing</h1>
        <p className="not-found-copy">
          We couldn&apos;t find the page you&apos;re looking for. Check the address, or head back home.
        </p>
        <Link className="hero-primary-action" href="/">
          Back to homepage
        </Link>
      </section>
    </main>
  );
}
