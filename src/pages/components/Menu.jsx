import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';

// Tempo sem rolagem para considerar que a página parou.
const SCROLL_IDLE_MS = 150;

export default function Menu() {
    const [isOpen, setIsOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [scrollProgress, setScrollProgress] = useState(0);
    const [currentHash, setCurrentHash] = useState('');
    const [navHidden, setNavHidden] = useState(false);
    const navRef = useRef(null);
    const lastScrollY = useRef(0);
    const isOpenRef = useRef(false);
    const router = useRouter();

    const toggle = () => {
        if (!isOpen) setNavHidden(false);
        setIsOpen(!isOpen);
    };

    // Keep the mobile menu state available to the scroll handler.
    useEffect(() => {
        isOpenRef.current = isOpen;
    }, [isOpen]);

    useEffect(() => {
        let rafId;
        // Start from the real position so a restored/hash scroll doesn't
        // register as a downward gesture.
        lastScrollY.current = window.scrollY;

        const handleScroll = () => {
            if (rafId) return;

            rafId = requestAnimationFrame(() => {
                const y = window.scrollY;
                const delta = y - lastScrollY.current;
                lastScrollY.current = y;

                setScrolled(y > 20);

                // Hide on scroll down, reveal on scroll up. Stay visible near
                // the top and never hide with the mobile menu open.
                if (!isOpenRef.current) {
                    if (y < 24) {
                        setNavHidden(false);
                    } else if (delta > 4 && y > 120) {
                        setNavHidden(true);
                    } else if (delta < -4) {
                        setNavHidden(false);
                    }
                }

                const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
                const currentProgress = scrollHeight > 0 ? (y / scrollHeight) * 100 : 0;
                setScrollProgress(Math.min(currentProgress, 100));
                rafId = null;
            });
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => {
            window.removeEventListener('scroll', handleScroll);
            if (rafId) cancelAnimationFrame(rafId);
        };
    }, []);

    // Close mobile menu (and reveal the header) on route or hash change
    useEffect(() => {
        const close = () => {
            setIsOpen(false);
            setNavHidden(false);
        };
        router.events.on('routeChangeStart', close);
        router.events.on('hashChangeStart', close);
        return () => {
            router.events.off('routeChangeStart', close);
            router.events.off('hashChangeStart', close);
        };
    }, [router.events]);

    // Close mobile menu when clicking outside the nav
    useEffect(() => {
        if (!isOpen) return undefined;
        const handlePointerDown = (event) => {
            if (navRef.current && !navRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('pointerdown', handlePointerDown);
        return () => document.removeEventListener('pointerdown', handlePointerDown);
    }, [isOpen]);

    useEffect(() => {
        const syncHash = () => setCurrentHash(window.location.hash || '');
        syncHash();
        window.addEventListener('hashchange', syncHash);
        router.events.on('hashChangeComplete', syncHash);
        return () => {
            window.removeEventListener('hashchange', syncHash);
            router.events.off('hashChangeComplete', syncHash);
        };
    }, [router.asPath, router.events]);

    // Na home, tira a âncora da URL quando a rolagem para fora da seção, para
    // o recarregar não voltar a ela. replaceState (e não router.replace) evita
    // disparar o hashChangeStart, que reabriria o cabeçalho.
    useEffect(() => {
        if (router.pathname !== '/home') return undefined;
        let timer;

        const clearStaleHash = () => {
            const section = document.getElementById(window.location.hash.slice(1));
            if (!section) return;
            const { top, bottom } = section.getBoundingClientRect();
            const middle = window.innerHeight / 2;
            if (top <= middle && bottom >= middle) return;

            const url = window.location.pathname + window.location.search;
            window.history.replaceState({ ...window.history.state, url, as: url }, '', url);
            setCurrentHash('');
        };
        const handleScroll = () => {
            clearTimeout(timer);
            timer = setTimeout(clearStaleHash, SCROLL_IDLE_MS);
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => {
            window.removeEventListener('scroll', handleScroll);
            clearTimeout(timer);
        };
    }, [router.pathname]);

    const navItems = [
        { name: 'HOME', href: '/home', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
        { name: 'SOBRE', href: '/sobre', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' },
        { name: 'PORTFÓLIO', href: '/home#portfolio', icon: 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10' },
        { name: 'BLOG', href: '/blog', icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253' },
        { name: 'CONTATO', href: '/contato', icon: 'M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z' }
    ];

    const isActive = (href) => {
        // Para a home sem hash
        if (href === '/home') {
            return router.pathname === '/home' && !currentHash;
        }
        // Para links de âncora (/home#portfolio)
        if (href.includes('#')) {
            const [basePath, hash] = href.split('#');
            return router.pathname === basePath && currentHash === `#${hash}`;
        }
        // Para outras páginas (/blog, /contato)
        return router.pathname === href;
    };

    const linkStyle = (active, accentActive = false) => ({
        fontSize: '0.875rem',
        fontWeight: active ? 700 : 400,
        color: active
            ? (accentActive ? 'var(--color-accent)' : 'var(--color-text)')
            : 'var(--color-muted)',
        textDecoration: 'none',
    });

    return (
        <>
            <nav
                ref={navRef}
                className="fixed w-full top-0 left-0 z-50 transition-all duration-300"
                inert={navHidden}
                style={{
                    background: 'rgba(18, 18, 18, 0.92)',
                    backdropFilter: 'blur(12px)',
                    WebkitBackdropFilter: 'blur(12px)',
                    borderBottom: scrolled ? '1px solid var(--color-border)' : '1px solid transparent',
                    transform: navHidden ? 'translateY(-100%)' : 'translateY(0)',
                    willChange: 'transform',
                }}
            >
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {/* Mobile Menu */}
                    <div className="lg:hidden py-4">
                        <div className="flex items-center justify-between">
                            {/* Logo */}
                            <Link
                                href="/home"
                                className="mono-focus-ring"
                                style={{
                                    fontWeight: 700,
                                    color: 'var(--color-text)',
                                    fontSize: '1.25rem',
                                    letterSpacing: '-0.01em',
                                    textDecoration: 'none',
                                }}
                            >
                                Juliano Pereira<span style={{ color: 'var(--color-accent)' }}>.</span>
                            </Link>

                            {/* Hamburger Button */}
                            <button
                                type="button"
                                onClick={toggle}
                                className="mono-focus-ring relative flex h-10 w-10 items-center justify-center transition-all duration-300"
                                style={{
                                    background: 'var(--color-surface-alt)',
                                    borderRadius: 'var(--radius-full)',
                                    color: isOpen ? 'var(--color-accent)' : 'var(--color-muted)',
                                }}
                                aria-expanded={isOpen}
                                aria-controls="mobile-navigation"
                                aria-label="Toggle menu"
                            >
                                <div className="w-5 h-4 flex flex-col justify-between">
                                    <span className={`h-0.5 w-full rounded-full bg-current transform transition-all duration-300 ${isOpen ? 'translate-y-1.5 rotate-45' : ''}`}></span>
                                    <span className={`h-0.5 w-full rounded-full bg-current transition-all duration-300 ${isOpen ? 'opacity-0' : ''}`}></span>
                                    <span className={`h-0.5 w-full rounded-full bg-current transform transition-all duration-300 ${isOpen ? '-translate-y-1.5 -rotate-45' : ''}`}></span>
                                </div>
                            </button>
                        </div>

                        {/* Mobile Dropdown Menu */}
                        <div
                          id="mobile-navigation"
                          aria-hidden={!isOpen}
                          inert={!isOpen}
                          className={`overflow-hidden transition-all duration-300 ${isOpen ? 'max-h-96 mt-4' : 'max-h-0'}`}
                        >
                            <div
                                className="p-2"
                                style={{ background: 'var(--color-surface-alt)', borderRadius: 'var(--radius-md)' }}
                            >
                                <ul className="space-y-1">
                                    {navItems.map((item) => {
                                        const active = isActive(item.href);
                                        return (
                                            <li key={item.name}>
                                                <Link
                                                    href={item.href}
                                                    prefetch={false}
                                                    className="mono-focus-ring flex items-center gap-3 px-4 py-3 transition-colors duration-200"
                                                    style={{
                                                        borderRadius: 'var(--radius-sm)',
                                                        ...linkStyle(active),
                                                        background: active ? 'rgba(255, 255, 255, 0.07)' : 'transparent',
                                                    }}
                                                >
                                                    <svg
                                                        className="w-4 h-4"
                                                        fill="none"
                                                        stroke="currentColor"
                                                        viewBox="0 0 24 24"
                                                        style={{ color: active ? 'var(--color-accent)' : undefined }}
                                                    >
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} />
                                                    </svg>
                                                    <span>{item.name}</span>
                                                </Link>
                                            </li>
                                        );
                                    })}
                                </ul>
                            </div>
                        </div>
                    </div>

                    {/* Desktop Menu */}
                    <div className="hidden lg:flex items-center justify-between py-4">
                        {/* Logo */}
                        <Link
                            href="/home"
                            className="mono-focus-ring shrink-0 whitespace-nowrap"
                            style={{
                                fontWeight: 700,
                                color: 'var(--color-text)',
                                fontSize: '1.5rem',
                                letterSpacing: '-0.01em',
                                textDecoration: 'none',
                            }}
                        >
                            Juliano Pereira<span style={{ color: 'var(--color-accent)' }}>.</span>
                        </Link>

                        {/* Navigation Links */}
                        <ul className="flex items-center gap-1">
                            {navItems.map((item) => (
                                <li key={item.name}>
                                    <Link
                                        href={item.href}
                                        prefetch={false}
                                        className="mono-focus-ring relative px-4 py-2 transition-all duration-300 flex items-center gap-2"
                                        style={{ ...linkStyle(isActive(item.href), true) }}
                                        onMouseEnter={(e) => {
                                            if (!isActive(item.href)) {
                                                e.currentTarget.style.color = 'var(--color-text)';
                                            }
                                        }}
                                        onMouseLeave={(e) => {
                                            if (!isActive(item.href)) {
                                                e.currentTarget.style.color = 'var(--color-muted)';
                                            }
                                        }}
                                    >
                                        <span>{item.name}</span>
                                    </Link>
                                </li>
                            ))}
                        </ul>

                        {/* CTA Button */}
                        <div className="flex items-center gap-3">
                            <Link href="/contato" prefetch={false} className="mono-focus-ring mono-button-primary flex shrink-0 items-center gap-2 whitespace-nowrap">
                                <span>Fale Comigo</span>
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                                </svg>
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Progress Bar (scroll indicator) */}
                <div className="absolute bottom-0 left-0 h-0.5 w-full" style={{ background: 'var(--color-border)' }}>
                    <div
                        className="h-full transition-all duration-300"
                        style={{ width: `${scrollProgress}%`, background: 'var(--color-accent)' }}
                    ></div>
                </div>
            </nav>

            {/* Spacer */}
            <div className="h-16 sm:h-20"></div>
        </>
    );
}
