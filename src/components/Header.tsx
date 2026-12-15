'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Icon } from './Icon';
import { mainNav, site } from '@/lib/site';
import { services, addOns } from '@/lib/services';

export function Logo() {
  return (
    <Link href="/" className="logo" aria-label={`${site.name} home`}>
      <span className="logo-mark" aria-hidden="true">G</span>
      <span>{site.name}</span>
    </Link>
  );
}

export function Header() {
  const pathname = usePathname();
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const megaRef = useRef<HTMLLIElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuToggleRef = useRef<HTMLButtonElement>(null);
  const closeMobileRef = useRef<HTMLButtonElement>(null);

  // Close menus on navigation.
  useEffect(() => {
    setMegaOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Escape closes the mega-menu and returns focus; clicking outside closes it.
  useEffect(() => {
    if (!megaOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMegaOpen(false);
        triggerRef.current?.focus();
      }
    };
    const onClick = (e: MouseEvent) => {
      if (megaRef.current && !megaRef.current.contains(e.target as Node)) setMegaOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClick);
    };
  }, [megaOpen]);

  // Mobile menu: lock scroll, focus close button, Escape to close.
  useEffect(() => {
    if (!mobileOpen) return;
    document.body.style.overflow = 'hidden';
    closeMobileRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        menuToggleRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKey);
    };
  }, [mobileOpen]);

  const isActive = (href: string) => pathname === href || (href !== '/' && pathname.startsWith(href));
  const serviceActive = pathname.startsWith('/services') || services.some((s) => pathname.startsWith(`/${s.slug}`));

  return (
    <header className={`site-header${scrolled ? ' scrolled' : ''}`}>
      <div className="container header-inner">
        <Logo />
        <nav className="nav" aria-label="Main">
          <ul className="nav-list">
            {mainNav.map((item) =>
              item.mega ? (
                <li key={item.href} ref={megaRef} onMouseLeave={() => setMegaOpen(false)}>
                  <button
                    ref={triggerRef}
                    type="button"
                    className="nav-trigger"
                    aria-expanded={megaOpen}
                    aria-controls="mega-services"
                    onClick={() => setMegaOpen((o) => !o)}
                    onMouseEnter={() => setMegaOpen(true)}
                    style={serviceActive ? { color: 'var(--accent-ink)' } : undefined}
                  >
                    {item.label} <Icon name="chevron" size={16} />
                  </button>
                  <div id="mega-services" className="mega" hidden={!megaOpen}>
                    <div className="container mega-inner">
                      <div>
                        <ul className="mega-grid">
                          {services.map((s) => (
                            <li key={s.slug}>
                              <Link className="mega-item" href={`/${s.slug}/`}>
                                <span className="icon-badge" style={{ margin: 0, width: 40, height: 40 }}>
                                  <Icon name={s.icon} size={20} />
                                </span>
                                <span>
                                  <strong>{s.name}</strong>
                                  <span>{s.cardText}</span>
                                </span>
                              </Link>
                            </li>
                          ))}
                          <li>
                            <Link className="mega-item" href="/services/">
                              <span className="icon-badge" style={{ margin: 0, width: 40, height: 40 }}>
                                <Icon name="layers" size={20} />
                              </span>
                              <span>
                                <strong>All services</strong>
                                <span>{addOns.map((a) => a.title.split(' ')[0]).join(', ')} and more</span>
                              </span>
                            </Link>
                          </li>
                        </ul>
                      </div>
                      <div className="mega-aside on-dark">
                        <h3>Not sure where to start?</h3>
                        <p>Tell us your goal. We&apos;ll recommend the smallest set of services that gets you there.</p>
                        <Link href="/contact/" className="btn btn-accent btn-sm">
                          Book a free discovery call
                        </Link>
                      </div>
                    </div>
                  </div>
                </li>
              ) : (
                <li key={item.href}>
                  <Link href={item.href} className="nav-link" aria-current={isActive(item.href) ? 'page' : undefined}>
                    {item.label}
                  </Link>
                </li>
              )
            )}
          </ul>
        </nav>
        <Link href="/contact/" className="btn btn-primary btn-sm header-cta">
          Book a Call
        </Link>
        <button ref={menuToggleRef} type="button" className="menu-toggle" aria-label="Open menu" aria-expanded={mobileOpen} aria-controls="mobile-menu" onClick={() => setMobileOpen(true)}>
          <Icon name="menu" />
        </button>
      </div>

      {mobileOpen && (
        <div id="mobile-menu" className="mobile-menu" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="container">
            <div className="mobile-menu-head">
              <Logo />
              <button ref={closeMobileRef} type="button" className="menu-toggle" aria-label="Close menu" onClick={() => setMobileOpen(false)}>
                <Icon name="x" />
              </button>
            </div>
            <nav aria-label="Mobile">
              <ul>
                <li>
                  <details>
                    <summary>
                      Services <Icon name="chevron" size={18} />
                    </summary>
                    <ul className="sub">
                      <li><Link href="/services/">All services</Link></li>
                      {services.map((s) => (
                        <li key={s.slug}><Link href={`/${s.slug}/`}>{s.name}</Link></li>
                      ))}
                    </ul>
                  </details>
                </li>
                {mainNav.filter((n) => !n.mega).map((item) => (
                  <li key={item.href}><Link href={item.href}>{item.label}</Link></li>
                ))}
                <li><Link href="/process/">Process</Link></li>
                <li><Link href="/pricing-or-packages/">Pricing & packages</Link></li>
              </ul>
            </nav>
            <Link href="/contact/" className="btn btn-primary" style={{ width: '100%', marginTop: '1.5rem' }}>
              Book a Free Discovery Call
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
