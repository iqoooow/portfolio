import { Link } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';
import Layout from '../components/layout/Layout';
import SEO from '../components/SEO';
import { useLanguage } from '../context/hooks';

const NotFound = () => {
    const { lang } = useLanguage();

    return (
        <Layout>
            <SEO
                title={lang === 'uz' ? '404 — Sahifa topilmadi' : '404 — Page Not Found'}
                robots="noindex, nofollow"
            />
            <div className="min-h-[75vh] flex-center flex-col text-center px-4">
                <span className="font-mono text-xs uppercase tracking-wider text-[var(--gold)] px-3 py-1 rounded border border-[color-mix(in_srgb,var(--gold)_40%,transparent)] bg-[var(--panel)] mb-5">
                    Error 404
                </span>

                <h1 className="text-[clamp(2.5rem,6vw,4.2rem)] font-semibold tracking-[-0.028em] text-[var(--text)] mb-3">
                    {lang === 'uz' ? 'Sahifa topilmadi' : 'Page not found'}
                </h1>

                <p className="text-sm sm:text-base text-[var(--mute)] max-w-md mx-auto mb-8 leading-relaxed">
                    {lang === 'uz'
                        ? "Siz qidirayotgan sahifa mavjud emas yoki boshqa manzilga ko'chirilgan."
                        : "The page you're looking for doesn't exist or has been moved."}
                </p>

                <div className="flex flex-wrap items-center justify-center gap-3">
                    <Link to="/" className="btn-gold">
                        <Home size={16} />
                        {lang === 'uz' ? 'Bosh sahifaga qaytish' : 'Back to Home'}
                    </Link>
                    <button
                        type="button"
                        onClick={() => window.history.back()}
                        className="btn btn-outline"
                    >
                        <ArrowLeft size={16} />
                        {lang === 'uz' ? 'Orqaga qaytish' : 'Go Back'}
                    </button>
                </div>
            </div>
        </Layout>
    );
};

export default NotFound;
