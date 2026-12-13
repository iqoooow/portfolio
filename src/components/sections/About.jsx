import { User } from 'lucide-react';
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useLanguage, useProfile } from '../../context/hooks';
import { handleLiquidSpotlight } from '../../lib/liquid';
import { useLocalizedValue } from '../../lib/i18n';
import LocalizedText from '../ui/LocalizedText';

const renderSkillIcon = (name = '', fallbackIcon = '') => {
    const n = name.toLowerCase();
    if (n.includes('typescript') || n === 'ts') {
        return <i aria-hidden="true">TS</i>;
    }
    if (n.includes('javascript') || n === 'js') {
        return <i className="fa-brands fa-js" aria-hidden="true" />;
    }
    if (n.includes('react')) {
        return <i className="fa-brands fa-react" aria-hidden="true" />;
    }
    if (n.includes('node')) {
        return <i className="fa-brands fa-node-js" aria-hidden="true" />;
    }
    if (n.includes('python') || n.includes('django') || n.includes('fastapi')) {
        return <i className="fa-brands fa-python" aria-hidden="true" />;
    }
    if (n.includes('postgres') || n.includes('sql') || n.includes('mongo') || n.includes('redis') || n.includes('supabase') || n.includes('database')) {
        return <i className="fa-solid fa-database" aria-hidden="true" />;
    }
    if (n.includes('git')) {
        return <i className="fa-brands fa-git-alt" aria-hidden="true" />;
    }
    if (n.includes('docker')) {
        return <i className="fa-brands fa-docker" aria-hidden="true" />;
    }
    if (n.includes('php')) {
        return <i className="fa-brands fa-php" aria-hidden="true" />;
    }
    if (n.includes('laravel')) {
        return <i className="fa-brands fa-laravel" aria-hidden="true" />;
    }
    if (n.includes('html')) {
        return <i className="fa-brands fa-html5" aria-hidden="true" />;
    }
    if (n.includes('css') || n.includes('tailwind')) {
        return <i className="fa-brands fa-css3-alt" aria-hidden="true" />;
    }
    if (n.includes('golang') || n === 'go') {
        return <i className="fa-brands fa-golang" aria-hidden="true" />;
    }
    if (n.includes('linux') || n.includes('ubuntu')) {
        return <i className="fa-brands fa-linux" aria-hidden="true" />;
    }
    if (n.includes('java')) {
        return <i className="fa-brands fa-java" aria-hidden="true" />;
    }
    if (n.includes('vue')) {
        return <i className="fa-brands fa-vuejs" aria-hidden="true" />;
    }
    if (n.includes('aws')) {
        return <i className="fa-brands fa-aws" aria-hidden="true" />;
    }
    if (n.includes('figma')) {
        return <i className="fa-brands fa-figma" aria-hidden="true" />;
    }

    if (fallbackIcon === 'Server') return <i className="fa-solid fa-server" aria-hidden="true" />;
    if (fallbackIcon === 'Database') return <i className="fa-solid fa-database" aria-hidden="true" />;
    if (fallbackIcon === 'Globe') return <i className="fa-solid fa-globe" aria-hidden="true" />;
    if (fallbackIcon === 'Boxes') return <i className="fa-solid fa-cubes" aria-hidden="true" />;

    return <i className="fa-solid fa-code" aria-hidden="true" />;
};

const About = () => {
    const { profile, loading: profileLoading } = useProfile();
    const [skills, setSkills] = useState([]);
    const [skillsLoading, setSkillsLoading] = useState(true);
    const { lang } = useLanguage();

    const activeProfile = profile || {};
    const fallbackBio =
        lang === 'uz'
            ? 'Men web-ilovalar, backend API va ma’lumotlar bazasi arxitekturasini yaratishga ixtisoslashgan Full-Stack dasturchiman.'
            : 'I am a Full-Stack & Backend developer focused on building reliable web applications, APIs, and scalable server architectures.';
    const localizedBio = useLocalizedValue(
        activeProfile.about_bio || activeProfile.bio || fallbackBio,
        activeProfile.bio_en,
        lang
    );

    useEffect(() => {
        const getSkills = async () => {
            try {
                const { data: skillsData } = await supabase
                    .from('skills')
                    .select('*')
                    .order('percentage', { ascending: false });
                if (skillsData) setSkills(skillsData);
            } finally {
                setSkillsLoading(false);
            }
        };
        getSkills();
    }, []);

    if (profileLoading || skillsLoading) {
        return (
            <section id="about" className="section-padding border-b border-[color-mix(in_srgb,var(--mute)_20%,transparent)]">
                <div className="container grid md:grid-cols-12 gap-12 items-start">
                    <div className="md:col-span-5 aspect-square bg-[var(--panel)] rounded-[10px] animate-pulse" />
                    <div className="md:col-span-7 space-y-4">
                        <div className="h-8 w-44 bg-[var(--panel)] rounded animate-pulse" />
                        <div className="h-24 w-full bg-[var(--panel)] rounded animate-pulse" />
                        <div className="h-32 w-full bg-[var(--panel)] rounded animate-pulse" />
                    </div>
                </div>
            </section>
        );
    }

    return (
        <section
            id="about"
            className="section-padding border-b border-[color-mix(in_srgb,var(--mute)_20%,transparent)]"
        >
            <div className="container grid md:grid-cols-12 gap-10 lg:gap-14 items-start">
                {/* Left: Portrait + Fact Strip */}
                <div className="md:col-span-5 space-y-4">
                    <div
                        onPointerMove={handleLiquidSpotlight}
                        className="surface-panel aspect-square flex-center"
                    >
                        {activeProfile.hero_image_url ? (
                            <img
                                src={activeProfile.hero_image_url}
                                alt="Profile"
                                className="w-full h-full object-cover"
                                loading="lazy"
                                decoding="async"
                            />
                        ) : (
                            <User size={96} strokeWidth={1.25} className="text-[var(--mute)]" />
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div onPointerMove={handleLiquidSpotlight} className="surface-panel p-4">
                            <div className="text-2xl font-bold text-[var(--gold)]">2+</div>
                            <div className="font-mono text-xs text-[var(--mute)] mt-0.5">
                                {lang === 'uz' ? 'Yillik tajriba' : 'Years Experience'}
                            </div>
                        </div>
                        <div onPointerMove={handleLiquidSpotlight} className="surface-panel p-4">
                            <div className="text-2xl font-bold text-[var(--gold)]">50+</div>
                            <div className="font-mono text-xs text-[var(--mute)] mt-0.5">
                                {lang === 'uz' ? 'Tugallangan loyiha' : 'Projects Delivered'}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right: Bio + Wave-Floating 3D-Icon Skills */}
                <div className="md:col-span-7">
                    <span className="font-mono text-xs uppercase tracking-wider text-[var(--gold)] block mb-2">
                        03 / {lang === 'uz' ? 'Ko‘nikmalar va Haqimda' : 'About & Skills'}
                    </span>

                    <h2 className="text-[clamp(1.8rem,4vw,2.8rem)] font-semibold tracking-[-0.028em] text-[var(--text)] mb-5">
                        {lang === 'uz' ? 'Ko‘nikmalar' : 'Skills & Background'}
                    </h2>

                    <p className="text-base text-[var(--mute)] leading-relaxed mb-8 whitespace-pre-line">
                        {localizedBio}
                    </p>

                    {skills.length > 0 && (
                        <div className="skills-wave" aria-label={lang === 'uz' ? 'Ko‘nikmalar' : 'Skills'}>
                            {skills.map((skill, index) => (
                                <b
                                    key={skill.id}
                                    tabIndex={0}
                                    className="skill-chip"
                                    style={{ '--i': index }}
                                >
                                    <span className="skill-chip-icon">
                                        {renderSkillIcon(`${skill.name} ${skill.name_en || ''}`, skill.icon)}
                                    </span>
                                    <span>
                                        <LocalizedText uz={skill.name} en={skill.name_en} />
                                    </span>
                                    <span className="font-mono text-xs text-[var(--mute)]">
                                        {skill.percentage}%
                                    </span>
                                </b>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
};

export default About;
