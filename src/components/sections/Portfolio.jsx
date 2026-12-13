import { useState, useEffect } from 'react';
import { ExternalLink, Github, X, ArrowUpRight, FolderGit2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useLanguage } from '../../context/hooks';
import { handleLiquidTilt3D, resetLiquidTilt3D } from '../../lib/liquid';
import LocalizedText from '../ui/LocalizedText';

const Portfolio = () => {
    const [projects, setProjects] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedProject, setSelectedProject] = useState(null);
    const { lang } = useLanguage();

    useEffect(() => {
        const getProjects = async () => {
            try {
                const { data } = await supabase
                    .from('projects')
                    .select('*')
                    .order('created_at', { ascending: false });
                if (data) setProjects(data);
            } finally {
                setIsLoading(false);
            }
        };
        getProjects();
    }, []);

    useEffect(() => {
        if (!selectedProject) return;
        const onKeyDown = (e) => {
            if (e.key === 'Escape') setSelectedProject(null);
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [selectedProject]);

    return (
        <section
            id="portfolio"
            className="section-padding border-b border-[color-mix(in_srgb,var(--mute)_20%,transparent)]"
        >
            <div className="container">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
                    <div>
                        <span className="font-mono text-xs uppercase tracking-wider text-[var(--gold)] block mb-2">
                            01 / {lang === 'uz' ? 'Portfolio' : 'Selected Work'}
                        </span>
                        <h2 className="text-[clamp(1.8rem,4vw,2.8rem)] font-semibold tracking-[-0.028em] text-[var(--text)]">
                            {lang === 'uz' ? 'Tanlangan loyihalar' : 'Featured Projects'}
                        </h2>
                    </div>
                    <p className="text-sm sm:text-base text-[var(--mute)] max-w-md">
                        {lang === 'uz'
                            ? 'Amaliyotda ishlayotgan web-ilovalar, API tizimlar va boshqaruv panellari.'
                            : 'Production web applications, backend APIs, and custom admin systems.'}
                    </p>
                </div>

                {isLoading ? (
                    <div className="projects-grid-3d">
                        {[1, 2, 3].map((i) => (
                            <div
                                key={i}
                                className="h-[340px] bg-[var(--panel)] border border-[color-mix(in_srgb,var(--mute)_25%,transparent)] rounded-[10px] animate-pulse"
                            />
                        ))}
                    </div>
                ) : projects.length === 0 ? (
                    <div className="surface-panel p-10 text-center">
                        <FolderGit2 size={28} className="mx-auto text-[var(--mute)] mb-3" />
                        <p className="text-sm text-[var(--mute)]">
                            {lang === 'uz' ? 'Hozircha loyihalar qo‘shilmagan.' : 'No projects published yet.'}
                        </p>
                    </div>
                ) : (
                    <div className="projects-grid-3d">
                        {projects.map((project) => (
                            <article
                                key={project.id}
                                onClick={() => setSelectedProject(project)}
                                onPointerMove={handleLiquidTilt3D}
                                onPointerLeave={resetLiquidTilt3D}
                                className="project-card-3d group"
                            >
                                <div className="project-shot-3d w-full">
                                    <img
                                        src={project.image_url || 'https://placehold.co/800x500/121a30/ece9e2?text=Project'}
                                        alt={project.title}
                                        className="w-full h-full object-cover"
                                        loading="lazy"
                                        decoding="async"
                                    />
                                </div>

                                <div className="project-title-3d w-full">
                                    <div className="flex-between gap-2 mb-1">
                                        <span className="font-mono text-xs uppercase tracking-wider text-[var(--gold)]">
                                            <LocalizedText uz={project.category || 'Project'} en={project.category_en} />
                                        </span>
                                        <button
                                            type="button"
                                            aria-expanded={selectedProject?.id === project.id}
                                            aria-label={`${project.title} — ${lang === 'uz' ? 'Batafsil' : 'Details'}`}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setSelectedProject(project);
                                            }}
                                            className="inline-flex items-center gap-1 text-xs text-[var(--light)] hover:text-[var(--gold)] transition-colors"
                                        >
                                            {lang === 'uz' ? 'Batafsil' : 'Details'}
                                            <ArrowUpRight size={14} />
                                        </button>
                                    </div>
                                    <h3 className="text-xl font-semibold text-[var(--text)] mb-2">
                                        <LocalizedText uz={project.title} en={project.title_en} />
                                    </h3>
                                </div>

                                <div className="project-meta-3d w-full mt-auto">
                                    {project.description && (
                                        <p className="text-sm text-[var(--mute)] line-clamp-2 mb-3">
                                            <LocalizedText uz={project.description} en={project.description_en} />
                                        </p>
                                    )}

                                    {Array.isArray(project.technologies) && project.technologies.length > 0 && (
                                        <div className="flex flex-wrap gap-1.5">
                                            {project.technologies.slice(0, 4).map((tech) => (
                                                <span
                                                    key={tech}
                                                    className="px-2 py-0.5 rounded border border-[color-mix(in_srgb,var(--mute)_28%,transparent)] bg-[var(--bg)] font-mono text-[11px] text-[var(--mute)]"
                                                >
                                                    {tech}
                                                </span>
                                            ))}
                                            {project.technologies.length > 4 && (
                                                <span className="px-1.5 py-0.5 font-mono text-[11px] text-[var(--mute)]">
                                                    +{project.technologies.length - 4}
                                                </span>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </div>

            {/* Project Details Modal */}
            {selectedProject && (
                <div
                    className="fixed inset-0 z-[100] flex-center p-4 sm:p-6 bg-black/70 backdrop-blur-sm"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="project-modal-title"
                    onClick={() => setSelectedProject(null)}
                >
                    <div
                        className="surface-panel w-full max-w-3xl max-h-[90vh] overflow-y-auto !border-[color-mix(in_srgb,var(--gold)_40%,transparent)]"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="sticky top-0 z-10 bg-[var(--panel)] px-6 py-4 border-b border-[color-mix(in_srgb,var(--mute)_25%,transparent)] flex-between gap-4">
                            <div className="min-w-0">
                                <span className="font-mono text-xs uppercase tracking-wider text-[var(--gold)] block">
                                    <LocalizedText uz={selectedProject.category} en={selectedProject.category_en} />
                                </span>
                                <h3
                                    id="project-modal-title"
                                    className="text-xl font-semibold text-[var(--text)] truncate"
                                >
                                    <LocalizedText uz={selectedProject.title} en={selectedProject.title_en} />
                                </h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedProject(null)}
                                aria-label="Close project details"
                                className="h-9 w-9 inline-flex items-center justify-center rounded border border-[color-mix(in_srgb,var(--mute)_35%,transparent)] text-[var(--mute)] hover:border-[var(--gold)] hover:text-[var(--gold)] transition-colors shrink-0"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="aspect-[16/9] bg-[var(--bg)] border-b border-[color-mix(in_srgb,var(--mute)_20%,transparent)] overflow-hidden">
                            <img
                                src={selectedProject.image_url || 'https://placehold.co/800x450/121a30/ece9e2?text=Project'}
                                alt={selectedProject.title}
                                className="w-full h-full object-cover"
                                loading="lazy"
                                decoding="async"
                            />
                        </div>

                        <div className="p-6 sm:p-8 space-y-6">
                            <div className="grid md:grid-cols-3 gap-8">
                                <div className="md:col-span-2">
                                    <h4 className="font-mono text-xs uppercase tracking-wider text-[var(--gold)] mb-2">
                                        {lang === 'uz' ? 'Loyiha haqida' : 'Overview'}
                                    </h4>
                                    <p className="text-sm sm:text-base text-[var(--mute)] leading-relaxed whitespace-pre-line">
                                        <LocalizedText uz={selectedProject.description} en={selectedProject.description_en} />
                                    </p>
                                </div>

                                {Array.isArray(selectedProject.technologies) && selectedProject.technologies.length > 0 && (
                                    <div>
                                        <h4 className="font-mono text-xs uppercase tracking-wider text-[var(--gold)] mb-2">
                                            {lang === 'uz' ? 'Texnologiyalar' : 'Stack'}
                                        </h4>
                                        <div className="flex flex-wrap gap-1.5">
                                            {selectedProject.technologies.map((tech) => (
                                                <span
                                                    key={tech}
                                                    className="px-2.5 py-1 rounded border border-[color-mix(in_srgb,var(--mute)_30%,transparent)] bg-[var(--bg)] font-mono text-xs text-[var(--text)]"
                                                >
                                                    {tech}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="pt-5 border-t border-[color-mix(in_srgb,var(--mute)_20%,transparent)] flex flex-wrap items-center justify-between gap-3">
                                <div className="flex flex-wrap gap-3">
                                    {selectedProject.demo_link && (
                                        <a
                                            href={selectedProject.demo_link}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="btn-gold !py-2.5 !px-5 text-sm"
                                        >
                                            <ExternalLink size={15} />
                                            {lang === 'uz' ? 'Jonli ko‘rish' : 'Live Demo'}
                                        </a>
                                    )}
                                    {selectedProject.repo_link && (
                                        <a
                                            href={selectedProject.repo_link}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="btn btn-outline"
                                        >
                                            <Github size={15} />
                                            {lang === 'uz' ? 'Kod' : 'Repository'}
                                        </a>
                                    )}
                                </div>

                                <Link
                                    to="/#contact"
                                    onClick={() => setSelectedProject(null)}
                                    className="text-sm font-medium text-[var(--light)] hover:text-[var(--gold)] inline-flex items-center gap-1 transition-colors"
                                >
                                    {lang === 'uz' ? 'Shunga o‘xshash loyiha buyurtma berish' : 'Discuss a similar project'}
                                    <ArrowUpRight size={14} />
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
};

export default Portfolio;
