import { useState, useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';
import { useLanguage, useProfile } from '../context/hooks';
import Layout from '../components/layout/Layout';
import SEO from '../components/SEO';
import { MapPin, Mail, Github, Linkedin, Download, Printer, ExternalLink } from 'lucide-react';
import { useLocalizedValue } from '../lib/i18n';
import LocalizedText from '../components/ui/LocalizedText';

const ResumePage = () => {
    const { profile, loading: profileLoading } = useProfile();
    const [skills, setSkills] = useState([]);
    const [projects, setProjects] = useState([]);
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const { lang } = useLanguage();
    const printRef = useRef();

    const localizedRole = useLocalizedValue(profile?.role || '', profile?.role_en, lang);
    const localizedLocation = useLocalizedValue(profile?.location || '', profile?.location_en, lang);
    const localizedBio = useLocalizedValue(profile?.bio || '', profile?.bio_en, lang);

    useEffect(() => {
        const fetchAll = async () => {
            try {
                const [sk, pr, sv] = await Promise.all([
                    supabase.from('skills').select('*').order('percentage', { ascending: false }),
                    supabase.from('projects').select('*').order('created_at', { ascending: false }).limit(4),
                    supabase.from('services').select('*').limit(4),
                ]);
                if (sk.data) setSkills(sk.data);
                if (pr.data) setProjects(pr.data);
                if (sv.data) setServices(sv.data);
            } finally {
                setLoading(false);
            }
        };
        fetchAll();
    }, []);

    const handlePrint = () => window.print();

    const labels = {
        uz: {
            skills: "Ko'nikmalar",
            projects: 'Tanlangan loyihalar',
            services: 'Xizmatlar',
            download: 'PDF yuklab olish',
            print: 'Chop etish',
            available: 'Frilans uchun ochiq',
            summary: 'Qisqacha',
        },
        en: {
            skills: 'Skills',
            projects: 'Selected Projects',
            services: 'Services',
            download: 'Download PDF',
            print: 'Print',
            available: 'Available for hire',
            summary: 'Summary',
        },
    }[lang];

    if (loading || profileLoading) {
        return (
            <Layout>
                <div className="min-h-[70vh] flex-center">
                    <div className="w-6 h-6 border-2 border-[var(--gold)] border-t-transparent rounded-full animate-spin" />
                </div>
            </Layout>
        );
    }

    const displayName = profile?.full_name || 'Rajabboyev Ixlos';

    return (
        <Layout>
            <SEO
                title={lang === 'uz' ? `${displayName} — Rezyume` : `${displayName} — Resume`}
                description={profile?.bio}
                canonical="https://www.iqooow.uz/resume"
                structuredData={{
                    '@context': 'https://schema.org',
                    '@type': 'ProfilePage',
                    url: 'https://www.iqooow.uz/resume',
                    mainEntity: {
                        '@type': 'Person',
                        name: displayName,
                        jobTitle: profile?.role || 'Backend & Full-Stack Developer',
                        url: 'https://www.iqooow.uz/',
                    },
                }}
            />

            <style>{`
                @media print {
                    body * { visibility: hidden; }
                    #resume-content, #resume-content * { visibility: visible; }
                    #resume-content { position: absolute; top: 0; left: 0; width: 100%; padding: 0; }
                    .no-print { display: none !important; }
                }
            `}</style>

            <section className="py-12 md:py-16">
                <div className="container max-w-4xl">
                    <div className="no-print flex flex-wrap items-center justify-between gap-3 mb-6">
                        <span className="font-mono text-xs uppercase tracking-wider text-[var(--gold)]">
                            Curriculum Vitae
                        </span>
                        <div className="flex items-center gap-3">
                            <button type="button" onClick={handlePrint} className="btn btn-outline">
                                <Printer size={15} />
                                {labels.print}
                            </button>
                            {profile?.cv_url && (
                                <a href={profile.cv_url} download className="btn-gold !py-2.5 !px-5 text-sm">
                                    <Download size={15} />
                                    {labels.download}
                                </a>
                            )}
                        </div>
                    </div>

                    <div id="resume-content" ref={printRef} className="space-y-6">
                        <div className="surface-panel p-6 sm:p-8">
                            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
                                {profile?.hero_image_url ? (
                                    <img
                                        src={profile.hero_image_url}
                                        alt={displayName}
                                        className="w-20 h-20 rounded-[10px] object-cover border border-[var(--gold)] shrink-0"
                                    />
                                ) : (
                                    <div className="w-20 h-20 rounded-[10px] border border-[var(--gold)] bg-[var(--bg)] text-[var(--gold)] font-mono text-2xl font-bold flex-center shrink-0">
                                        iq
                                    </div>
                                )}

                                <div className="flex-1 min-w-0">
                                    <div className="flex flex-wrap items-center gap-3 mb-1">
                                        <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.028em] text-[var(--text)]">
                                            {displayName}
                                        </h1>
                                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded border border-[color-mix(in_srgb,var(--gold)_40%,transparent)] bg-[var(--bg)] font-mono text-[11px] text-[var(--gold)]">
                                            <span className="w-1.5 h-1.5 rounded-full bg-[var(--gold)]" />
                                            {labels.available}
                                        </span>
                                    </div>

                                    {localizedRole && (
                                        <p className="text-sm sm:text-base font-medium text-[var(--light)] mb-3">
                                            {localizedRole}
                                        </p>
                                    )}

                                    <div className="flex flex-wrap gap-4 text-xs text-[var(--mute)]">
                                        {localizedLocation && (
                                            <span className="inline-flex items-center gap-1.5">
                                                <MapPin size={13} className="text-[var(--gold)]" />
                                                {localizedLocation}
                                            </span>
                                        )}
                                        {profile?.email && (
                                            <a
                                                href={`mailto:${profile.email}`}
                                                className="inline-flex items-center gap-1.5 hover:text-[var(--gold)] transition-colors"
                                            >
                                                <Mail size={13} className="text-[var(--gold)]" />
                                                {profile.email}
                                            </a>
                                        )}
                                        {profile?.github_link && (
                                            <a
                                                href={profile.github_link}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-1.5 hover:text-[var(--gold)] transition-colors"
                                            >
                                                <Github size={13} className="text-[var(--gold)]" />
                                                GitHub
                                            </a>
                                        )}
                                        {profile?.linkedin_link && (
                                            <a
                                                href={profile.linkedin_link}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-1.5 hover:text-[var(--gold)] transition-colors"
                                            >
                                                <Linkedin size={13} className="text-[var(--gold)]" />
                                                LinkedIn
                                            </a>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {localizedBio && (
                                <div className="mt-6 pt-6 border-t border-[color-mix(in_srgb,var(--mute)_20%,transparent)]">
                                    <h2 className="font-mono text-xs uppercase tracking-wider text-[var(--gold)] mb-2">
                                        {labels.summary}
                                    </h2>
                                    <p className="text-sm sm:text-base text-[var(--mute)] leading-relaxed whitespace-pre-line">
                                        {localizedBio}
                                    </p>
                                </div>
                            )}
                        </div>

                        <div className="grid md:grid-cols-12 gap-6">
                            <div className="md:col-span-5 space-y-6">
                                {skills.length > 0 && (
                                    <div className="surface-panel p-6">
                                        <h2 className="font-mono text-xs uppercase tracking-wider text-[var(--gold)] mb-4">
                                            {labels.skills}
                                        </h2>
                                        <div className="space-y-3.5">
                                            {skills.map((skill) => (
                                                <div key={skill.id}>
                                                    <div className="flex-between text-sm mb-1">
                                                        <span className="font-medium text-[var(--text)]">
                                                            <LocalizedText uz={skill.name} en={skill.name_en} />
                                                        </span>
                                                        <span className="font-mono text-xs text-[var(--mute)]">
                                                            {skill.percentage}%
                                                        </span>
                                                    </div>
                                                    <div className="h-1.5 bg-[var(--bg)] rounded-full overflow-hidden">
                                                        <div
                                                            className="h-full bg-[var(--gold)] rounded-full"
                                                            style={{ width: `${skill.percentage}%` }}
                                                        />
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {services.length > 0 && (
                                    <div className="surface-panel p-6">
                                        <h2 className="font-mono text-xs uppercase tracking-wider text-[var(--gold)] mb-4">
                                            {labels.services}
                                        </h2>
                                        <div className="divide-y divide-[color-mix(in_srgb,var(--mute)_20%,transparent)]">
                                            {services.map((svc) => (
                                                <div key={svc.id} className="py-3 first:pt-0 last:pb-0">
                                                    <p className="text-sm font-semibold text-[var(--text)]">
                                                        <LocalizedText uz={svc.title} en={svc.title_en} />
                                                    </p>
                                                    <p className="text-xs text-[var(--mute)] mt-0.5 line-clamp-2">
                                                        <LocalizedText uz={svc.description} en={svc.description_en} />
                                                    </p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="md:col-span-7">
                                {projects.length > 0 && (
                                    <div className="surface-panel p-6">
                                        <h2 className="font-mono text-xs uppercase tracking-wider text-[var(--gold)] mb-4">
                                            {labels.projects}
                                        </h2>
                                        <div className="space-y-4">
                                            {projects.map((project) => (
                                                <div
                                                    key={project.id}
                                                    className="p-4 rounded border border-[color-mix(in_srgb,var(--mute)_25%,transparent)] bg-[var(--bg)]"
                                                >
                                                    <div className="flex-between gap-2 mb-1">
                                                        <h3 className="font-semibold text-sm text-[var(--text)]">
                                                            <LocalizedText uz={project.title} en={project.title_en} />
                                                        </h3>
                                                        <div className="flex gap-1.5">
                                                            {project.repo_link && (
                                                                <a
                                                                    href={project.repo_link}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    aria-label="Repository"
                                                                    className="p-1 text-[var(--mute)] hover:text-[var(--gold)] transition-colors"
                                                                >
                                                                    <Github size={14} />
                                                                </a>
                                                            )}
                                                            {project.demo_link && (
                                                                <a
                                                                    href={project.demo_link}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    aria-label="Live Demo"
                                                                    className="p-1 text-[var(--mute)] hover:text-[var(--gold)] transition-colors"
                                                                >
                                                                    <ExternalLink size={14} />
                                                                </a>
                                                            )}
                                                        </div>
                                                    </div>

                                                    {project.category && (
                                                        <span className="inline-block font-mono text-[11px] text-[var(--gold)] mb-1.5">
                                                            <LocalizedText uz={project.category} en={project.category_en} />
                                                        </span>
                                                    )}

                                                    {project.description && (
                                                        <p className="text-xs text-[var(--mute)] leading-relaxed line-clamp-2">
                                                            <LocalizedText uz={project.description} en={project.description_en} />
                                                        </p>
                                                    )}

                                                    {(project.technologies || []).length > 0 && (
                                                        <div className="flex flex-wrap gap-1.5 mt-3">
                                                            {project.technologies.map((t) => (
                                                                <span
                                                                    key={t}
                                                                    className="px-2 py-0.5 rounded bg-[var(--panel)] border border-[color-mix(in_srgb,var(--mute)_25%,transparent)] font-mono text-[11px] text-[var(--mute)]"
                                                                >
                                                                    {t}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="text-center font-mono text-xs text-[var(--mute)] pt-2">
                            iqooow.uz/resume · {new Date().getFullYear()}
                        </div>
                    </div>
                </div>
            </section>
        </Layout>
    );
};

export default ResumePage;
