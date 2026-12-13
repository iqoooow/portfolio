import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import ThemeToggle from '../ui/ThemeToggle';
import LanguageToggle from '../ui/LanguageToggle';
import { useLanguage } from '../../context/hooks';

const Navbar = () => {
    const [isScrolled, setIsScrolled] = useState(false);
    const [openAtPath, setOpenAtPath] = useState(null);
    const { lang } = useLanguage();
    const location = useLocation();
    const isHome = location.pathname === '/';
    const currentKey = `${location.pathname}${location.hash}`;
    const isMenuOpen = openAtPath === currentKey;

    const h = (hash) => (isHome ? hash : `/${hash}`);

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 8);
        };
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const labels = {
        uz: {
            home: 'Bosh sahifa',
            portfolio: 'Loyihalar',
            services: 'Xizmatlar',
            about: 'Ko‘nikmalar',
            blog: 'Blog',
            contact: 'Aloqa',
            hireMe: 'Buyurtma berish',
        },
        en: {
            home: 'Home',
            portfolio: 'Projects',
            services: 'Services',
            about: 'Skills',
            blog: 'Blog',
            contact: 'Contact',
            hireMe: 'Hire Me',
        },
    }[lang];

    const navLinks = [
        { name: labels.home, href: h('#home') },
        { name: labels.portfolio, href: h('#portfolio') },
        { name: labels.services, href: h('#services') },
        { name: labels.about, href: h('#about') },
        { name: labels.blog, href: '/blog' },
        { name: labels.contact, href: h('#contact') },
    ];

    return (
        <header
            className={`fixed top-0 left-0 right-0 z-50 h-16 transition-colors duration-200 border-b ${
                isScrolled
                    ? 'bg-[color-mix(in_srgb,var(--bg)_88%,transparent)] backdrop-blur-md border-[color-mix(in_srgb,var(--mute)_22%,transparent)]'
                    : 'bg-transparent border-transparent'
            }`}
        >
            <div className="container h-full flex-between gap-4">
                <Link to="/" className="flex items-center gap-2.5 group">
                    <span className="w-8 h-8 rounded-lg border border-[var(--gold)] bg-[color-mix(in_srgb,var(--panel)_75%,transparent)] backdrop-blur-md text-[var(--gold)] font-mono text-xs font-semibold flex-center tracking-tight shadow-[inset_0_1px_0_0_var(--glass-top)]">
                        iq
                    </span>
                    <span className="font-semibold text-base tracking-tight text-[var(--text)] group-hover:text-[var(--gold)] transition-colors">
                        iqooow
                    </span>
                </Link>

                {/* Desktop Nav */}
                <nav className="hidden md:flex items-center gap-1" aria-label="Primary">
                    {navLinks.map((link) => (
                        <Link
                            key={link.name}
                            to={link.href}
                            className="px-3 py-1.5 rounded text-sm font-medium whitespace-nowrap text-[var(--mute)] hover:text-[var(--text)] transition-colors"
                        >
                            {link.name}
                        </Link>
                    ))}
                </nav>

                <div className="hidden md:flex items-center gap-2">
                    <LanguageToggle />
                    <ThemeToggle />
                    <Link
                        to={h('#contact')}
                        className="btn-gold h-9 !py-0 !px-4 text-xs font-medium whitespace-nowrap"
                    >
                        {labels.hireMe}
                    </Link>
                </div>

                {/* Mobile Controls */}
                <div className="flex items-center gap-2 md:hidden">
                    <LanguageToggle />
                    <ThemeToggle />
                    <button
                        type="button"
                        onClick={() => setOpenAtPath(isMenuOpen ? null : currentKey)}
                        className="liquid-control h-9 w-9 inline-flex items-center justify-center text-[var(--text)]"
                        aria-label="Toggle menu"
                        aria-expanded={isMenuOpen}
                    >
                        {isMenuOpen ? <X size={18} /> : <Menu size={18} />}
                    </button>
                </div>
            </div>

            {/* Mobile Drawer */}
            {isMenuOpen && (
                <div className="md:hidden bg-[var(--panel)] border-b border-[color-mix(in_srgb,var(--mute)_25%,transparent)] px-4 py-4 shadow-lg">
                    <nav className="flex flex-col gap-1" aria-label="Mobile">
                        {navLinks.map((link) => (
                            <Link
                                key={link.name}
                                to={link.href}
                                className="px-3 py-2.5 rounded text-sm font-medium text-[var(--text)] hover:text-[var(--gold)] transition-colors"
                                onClick={() => setOpenAtPath(null)}
                            >
                                {link.name}
                            </Link>
                        ))}
                    </nav>
                    <div className="mt-3 pt-3 border-t border-[color-mix(in_srgb,var(--mute)_20%,transparent)]">
                        <Link
                            to={h('#contact')}
                            className="btn-gold w-full justify-center"
                            onClick={() => setOpenAtPath(null)}
                        >
                            {labels.hireMe}
                        </Link>
                    </div>
                </div>
            )}
        </header>
    );
};

export default Navbar;
