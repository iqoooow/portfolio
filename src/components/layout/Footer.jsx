import { Github, Linkedin, Mail, Instagram, Send } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage, useProfile } from '../../context/hooks';

const Footer = () => {
    const { lang } = useLanguage();
    const { profile } = useProfile();

    const socialLinks = [
        { href: profile?.github_link || 'https://github.com/iqoooow', label: 'GitHub', icon: Github, external: true },
        { href: profile?.linkedin_link || 'https://linkedin.com/in/ixlosbek-rajabboyev-b87b4539a', label: 'LinkedIn', icon: Linkedin, external: true },
        { href: 'https://t.me/iqooow', label: 'Telegram', icon: Send, external: true },
        { href: 'https://instagram.com/rjabaev_', label: 'Instagram', icon: Instagram, external: true },
        { href: `mailto:${profile?.email || 'ixashix7@gmail.com'}`, label: 'Email', icon: Mail, external: false },
    ];

    return (
        <footer className="relative bg-[color-mix(in_srgb,var(--bg)_78%,transparent)] backdrop-blur-md border-t border-[color-mix(in_srgb,var(--mute)_25%,transparent)] py-14">
            <div className="container">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 pb-8 border-b border-[color-mix(in_srgb,var(--mute)_20%,transparent)]">
                    <div>
                        <Link to="/" className="inline-flex items-center gap-2.5 mb-3 group">
                            <span className="w-7 h-7 rounded border border-[var(--gold)] bg-[var(--panel)] text-[var(--gold)] font-mono text-xs font-semibold flex-center">
                                iq
                            </span>
                            <span className="font-semibold text-base tracking-tight text-[var(--text)] group-hover:text-[var(--gold)] transition-colors">
                                iqooow
                            </span>
                        </Link>
                        <p className="text-sm text-[var(--mute)] max-w-sm">
                            {lang === 'uz'
                                ? 'Tezkor, xavfsiz web-ilovalar, API va server arxitekturasi.'
                                : 'Fast, secure web applications, APIs, and server architecture.'}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {socialLinks.map((item) => (
                            <a
                                key={item.label}
                                href={item.href}
                                target={item.external ? '_blank' : undefined}
                                rel={item.external ? 'noopener noreferrer' : undefined}
                                aria-label={item.label}
                                className="h-9 w-9 inline-flex items-center justify-center rounded border border-[color-mix(in_srgb,var(--mute)_30%,transparent)] bg-[var(--panel)] text-[var(--mute)] hover:border-[var(--gold)] hover:text-[var(--gold)] transition-colors"
                            >
                                <item.icon size={16} />
                            </a>
                        ))}
                    </div>
                </div>

                <div className="pt-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-[var(--mute)]">
                    <p>
                        &copy; {new Date().getFullYear()} iqooow.{' '}
                        {lang === 'uz' ? 'Barcha huquqlar himoyalangan.' : 'All rights reserved.'}
                    </p>
                    <div className="flex items-center gap-5">
                        <Link to="/#portfolio" className="hover:text-[var(--gold)] transition-colors">
                            {lang === 'uz' ? 'Loyihalar' : 'Projects'}
                        </Link>
                        <Link to="/blog" className="hover:text-[var(--gold)] transition-colors">
                            Blog
                        </Link>
                        <Link to="/resume" className="hover:text-[var(--gold)] transition-colors">
                            {lang === 'uz' ? 'Rezyume' : 'Resume'}
                        </Link>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
