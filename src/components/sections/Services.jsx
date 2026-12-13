import { Layout as LayoutIcon, Smartphone, PenTool, Server, Share2, Database, Code, ArrowUpRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useLanguage } from '../../context/hooks';
import { handleLiquidSpotlight } from '../../lib/liquid';
import LocalizedText from '../ui/LocalizedText';

const IconMap = {
    Layout: LayoutIcon,
    Smartphone,
    PenTool,
    Server,
    Share2,
    Database,
    Code,
};

const Services = () => {
    const [services, setServices] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const { lang } = useLanguage();

    const translateTitle = (title) => {
        if (lang === 'uz') {
            if (title === 'Create a Website') return 'Veb-sayt Yaratish';
            if (title === 'Create a Bot') return 'Telegram Bot Yaratish';
            if (title === 'Create a Apps' || title === 'Create an App') return 'Ilova Yaratish';
        }
        return title;
    };

    const translateDescription = (description) => {
        if (lang === 'en') {
            if (description.startsWith('Biznesingiz uchun professional web saytlar yaratamiz.')) {
                return 'Responsive, fast, and conversion-focused business websites and web applications.';
            }
            if (description.startsWith('Telegram botlar yaratamiz')) {
                return 'Custom Telegram bots for order handling, automated workflows, payment integrations, and admin panels.';
            }
            if (description.startsWith('Biznesingiz uchun professional mobil ilovalar.')) {
                return 'High-performance applications built for reliability and clean user experience.';
            }
        }
        return description;
    };

    useEffect(() => {
        const getServices = async () => {
            try {
                const { data } = await supabase.from('services').select('*');
                if (data) setServices(data);
            } finally {
                setIsLoading(false);
            }
        };
        getServices();
    }, []);

    return (
        <section
            id="services"
            className="section-padding border-b border-[color-mix(in_srgb,var(--mute)_20%,transparent)]"
        >
            <div className="container">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
                    <div>
                        <span className="font-mono text-xs uppercase tracking-wider text-[var(--gold)] block mb-2">
                            02 / {lang === 'uz' ? 'Xizmatlar' : 'Services'}
                        </span>
                        <h2 className="text-[clamp(1.8rem,4vw,2.8rem)] font-semibold tracking-[-0.028em] text-[var(--text)]">
                            {lang === 'uz' ? 'Qanday yordam bera olaman' : 'What I Build'}
                        </h2>
                    </div>
                    <p className="text-sm sm:text-base text-[var(--mute)] max-w-md">
                        {lang === 'uz'
                            ? 'G‘oyadan boshlab ishga tushirish va texnik qo‘llab-quvvatlashgacha bo‘lgan to‘liq yechimlar.'
                            : 'End-to-end engineering from system architecture to production deployment.'}
                    </p>
                </div>

                {isLoading ? (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1, 2, 3].map((i) => (
                            <div
                                key={i}
                                className="h-56 bg-[var(--panel)] border border-[color-mix(in_srgb,var(--mute)_25%,transparent)] rounded-[10px] animate-pulse"
                            />
                        ))}
                    </div>
                ) : services.length === 0 ? (
                    <div className="surface-panel p-10 text-center">
                        <p className="text-sm text-[var(--mute)]">
                            {lang === 'uz' ? 'Xizmatlar hali qo‘shilmagan.' : 'No services added yet.'}
                        </p>
                    </div>
                ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {services.map((service) => {
                            const Icon = IconMap[service.icon] || Code;
                            const presetEnTitle =
                                service.title_en ||
                                (lang === 'en' && translateTitle(service.title) !== service.title
                                    ? translateTitle(service.title)
                                    : '');
                            const presetEnDesc =
                                service.description_en ||
                                (lang === 'en' && translateDescription(service.description) !== service.description
                                    ? translateDescription(service.description)
                                    : '');
                            return (
                                <div
                                    key={service.id}
                                    onPointerMove={handleLiquidSpotlight}
                                    className="surface-panel p-6 flex flex-col justify-between gap-6 group"
                                >
                                    <div>
                                        <div className="flex-between mb-5">
                                            <div className="w-10 h-10 rounded border border-[color-mix(in_srgb,var(--light)_45%,transparent)] bg-[var(--bg)] flex-center text-[var(--gold)]">
                                                <Icon size={20} />
                                            </div>
                                            <Link
                                                to="/#contact"
                                                aria-label={service.title}
                                                className="text-[var(--mute)] group-hover:text-[var(--gold)] transition-colors"
                                            >
                                                <ArrowUpRight size={18} />
                                            </Link>
                                        </div>

                                        <h3 className="text-lg font-semibold mb-2 text-[var(--text)]">
                                            <LocalizedText uz={translateTitle(service.title)} en={presetEnTitle} />
                                        </h3>

                                        <p className="text-sm text-[var(--mute)] leading-relaxed">
                                            <LocalizedText uz={service.description} en={presetEnDesc} />
                                        </p>
                                    </div>

                                    <div className="pt-4 border-t border-[color-mix(in_srgb,var(--mute)_20%,transparent)]">
                                        <Link
                                            to="/#contact"
                                            className="text-xs font-medium text-[var(--light)] group-hover:text-[var(--gold)] inline-flex items-center gap-1 transition-colors"
                                        >
                                            {lang === 'uz' ? 'Buyurtma bo‘yicha gaplashish' : 'Request this service'}
                                            <ArrowUpRight size={13} />
                                        </Link>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </section>
    );
};

export default Services;
