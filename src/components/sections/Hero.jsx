import { ArrowRight, Download, ArrowUpRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage, useProfile } from '../../context/hooks';
import { useLocalizedValue } from '../../lib/i18n';

const FALLBACK_PROFILE = {
    role: 'Backend & Full-Stack Developer',
};

const DEFAULT_HERO_SUMMARY = {
    uz: "G‘oyani tez, xavfsiz va ishonchli ishlaydigan web-ilova, API va server tizimiga aylantiraman.",
    en: "I turn ideas into fast, secure, and reliable web applications, APIs, and backend systems.",
};

const Hero = () => {
    const { profile, loading } = useProfile();
    const [githubStats, setGithubStats] = useState(null);
    const stackRef = useRef(null);
    const { lang } = useLanguage();
    const activeProfile = profile || FALLBACK_PROFILE;
    const roleText = useLocalizedValue(activeProfile.role, activeProfile.role_en, lang);

    useEffect(() => {
        const getGithubStats = async () => {
            try {
                const res = await fetch('https://api.github.com/users/iqoooow');
                if (res.ok) {
                    const data = await res.json();
                    setGithubStats(data);
                }
            } catch {
                // Non-critical public stats
            }
        };

        getGithubStats();
    }, []);

    useEffect(() => {
        const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (calm) return;

        const handlePointerMove = (e) => {
            if (!stackRef.current) return;
            const x = e.clientX / window.innerWidth - 0.5;
            const y = e.clientY / window.innerHeight - 0.5;
            stackRef.current.style.transform = `rotateX(${58 - y * 24}deg) rotateZ(${-42 + x * 60}deg)`;
        };

        window.addEventListener('pointermove', handlePointerMove, { passive: true });
        return () => window.removeEventListener('pointermove', handlePointerMove);
    }, [loading]);

    if (loading) {
        return (
            <section id="home" className="min-h-[82vh] flex items-center py-16 border-b border-[color-mix(in_srgb,var(--mute)_20%,transparent)]">
                <div className="container grid md:grid-cols-[1.1fr_1fr] gap-8 items-center">
                    <div className="space-y-5">
                        <div className="h-7 w-52 bg-[var(--panel)] rounded animate-pulse" />
                        <div className="h-16 w-4/5 bg-[var(--panel)] rounded animate-pulse" />
                        <div className="h-16 w-full max-w-md bg-[var(--panel)] rounded animate-pulse" />
                        <div className="h-12 w-44 bg-[var(--panel)] rounded animate-pulse" />
                    </div>
                    <div className="h-[380px] bg-[var(--panel)] rounded-xl animate-pulse" />
                </div>
            </section>
        );
    }

    const bioText = activeProfile.hero_bio || DEFAULT_HERO_SUMMARY[lang] || DEFAULT_HERO_SUMMARY.uz;

    return (
        <section
            id="home"
            className="min-h-[84vh] flex items-center py-12 md:py-16 border-b border-[color-mix(in_srgb,var(--mute)_20%,transparent)]"
        >
            <div className="container grid md:grid-cols-[1.1fr_1fr] gap-8 lg:gap-10 items-center">
                {/* Left: Cinematic Typography + Bio + Gold CTA */}
                <div>
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[color-mix(in_srgb,var(--gold)_40%,transparent)] bg-[color-mix(in_srgb,var(--panel)_65%,transparent)] backdrop-blur-md text-xs font-mono text-[var(--gold)] mb-6">
                        <span className="h-2 w-2 rounded-full bg-[var(--gold)]" />
                        {lang === 'uz' ? 'Frilans buyurtmalar uchun ochiq' : 'Available for Freelance Projects'}
                    </div>

                    <h1 className="text-[clamp(2.5rem,5.5vw,4.3rem)] font-semibold leading-[1.08] tracking-[-0.028em] text-[var(--text)]">
                        {activeProfile.full_name || (lang === 'uz' ? 'Rajabboyev Ixlos' : 'Rajabboyev Ikhlos')}
                        <span className="block text-[clamp(1.25rem,2.4vw,1.9rem)] text-[var(--gold)] mt-2 tracking-[-0.02em]">
                            {roleText}
                        </span>
                    </h1>

                    <p className="text-[var(--mute)] max-w-[46ch] mt-6 mb-8 leading-relaxed">
                        {bioText}
                    </p>

                    <div className="flex flex-wrap items-center gap-4">
                        <Link to="/#portfolio" className="btn-gold">
                            {lang === 'uz' ? 'Loyihalarni ko‘rish' : 'View Projects'}
                            <ArrowRight size={16} />
                        </Link>

                        <Link to="/#contact" className="btn btn-outline">
                            {lang === 'uz' ? 'Buyurtma berish' : 'Start a Project'}
                        </Link>

                        {activeProfile.cv_url && (
                            <a
                                href={activeProfile.cv_url}
                                download
                                className="inline-flex items-center gap-1.5 px-2 py-2 text-sm text-[var(--mute)] hover:text-[var(--gold)] transition-colors"
                            >
                                <Download size={15} />
                                {lang === 'uz' ? 'CV' : 'Resume PDF'}
                            </a>
                        )}
                    </div>

                    <div className="mt-8 pt-6 border-t border-[color-mix(in_srgb,var(--mute)_20%,transparent)] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[var(--mute)]">
                        {githubStats ? (
                            <a
                                href={`https://github.com/${githubStats.login}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="hover:text-[var(--gold)] transition-colors"
                            >
                                GitHub: <strong className="text-[var(--text)]">{githubStats.public_repos}</strong> repos ·{' '}
                                <strong className="text-[var(--text)]">{githubStats.followers}</strong> followers
                            </a>
                        ) : (
                            <a
                                href="https://github.com/iqoooow"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="hover:text-[var(--gold)] transition-colors"
                            >
                                github.com/iqoooow
                            </a>
                        )}

                        <a
                            href="https://t.me/iqooow"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[var(--light)] hover:text-[var(--gold)] transition-colors"
                        >
                            Telegram: @iqooow
                            <ArrowUpRight size={13} />
                        </a>
                    </div>
                </div>

                {/* Right: 3-Layer CSS 3D Architecture Stack */}
                <div
                    className="stage-3d"
                    aria-label={
                        lang === 'uz'
                            ? 'Uch qatlamli 3D model: ma’lumotlar bazasi, server, interfeys'
                            : 'Three-layer 3D model: database, server, interface'
                    }
                >
                    <div ref={stackRef} className="stack-3d">
                        <div className="layer-3d" style={{ '--z': '-80px' }}>
                            {lang === 'uz' ? 'Ma’lumotlar bazasi' : 'Database'}
                        </div>
                        <div className="layer-3d" style={{ '--z': '0px' }}>
                            Server
                        </div>
                        <div className="layer-3d" style={{ '--z': '80px' }}>
                            {lang === 'uz' ? 'Interfeys' : 'Interface'}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Hero;
