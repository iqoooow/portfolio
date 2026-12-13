import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useLanguage } from '../context/hooks';
import { BookOpen, Calendar, ArrowRight, Search } from 'lucide-react';
import Layout from '../components/layout/Layout';
import SEO from '../components/SEO';
import LocalizedText from '../components/ui/LocalizedText';

const BlogPage = () => {
    const [blogs, setBlogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [activeTag, setActiveTag] = useState('');
    const { lang } = useLanguage();

    useEffect(() => {
        const fetchBlogs = async () => {
            try {
                const { data } = await supabase
                    .from('blogs')
                    .select('*')
                    .eq('published', true)
                    .order('created_at', { ascending: false });
                if (data) setBlogs(data);
            } finally {
                setLoading(false);
            }
        };
        fetchBlogs();
    }, []);

    const allTags = [...new Set(blogs.flatMap((b) => b.tags || []))];

    const filtered = blogs.filter((b) => {
        const q = search.toLowerCase();
        const matchSearch =
            (b.title || '').toLowerCase().includes(q) ||
            (b.title_en || '').toLowerCase().includes(q) ||
            (b.excerpt || '').toLowerCase().includes(q) ||
            (b.excerpt_en || '').toLowerCase().includes(q);
        const matchTag = activeTag ? (b.tags || []).includes(activeTag) : true;
        return matchSearch && matchTag;
    });

    return (
        <Layout>
            <SEO
                title="Blog — iqooow"
                description={
                    lang === 'uz'
                        ? "Texnik maqolalar, backend arxitektura va dasturlash bo'yicha tajribalar."
                        : 'Technical articles on backend architecture and software engineering by iqooow.'
                }
                canonical="https://www.iqooow.uz/blog"
                structuredData={{
                    '@context': 'https://schema.org',
                    '@type': 'CollectionPage',
                    name: 'iqooow Blog',
                    url: 'https://www.iqooow.uz/blog',
                    description:
                        lang === 'uz'
                            ? "Texnik maqolalar va dasturlash bo'yicha tajribalar."
                            : 'Technical articles and engineering insights.',
                }}
            />

            <section className="py-14 md:py-20">
                <div className="container max-w-4xl">
                    <div className="mb-10 pb-8 border-b border-[color-mix(in_srgb,var(--mute)_20%,transparent)]">
                        <span className="font-mono text-xs uppercase tracking-wider text-[var(--gold)] block mb-2">
                            {lang === 'uz' ? 'Texnik maqolalar' : 'Writing'}
                        </span>
                        <h1 className="text-[clamp(2.2rem,5vw,3.5rem)] font-semibold tracking-[-0.028em] text-[var(--text)] mb-3">
                            Blog
                        </h1>
                        <p className="text-base text-[var(--mute)] max-w-xl">
                            {lang === 'uz'
                                ? 'Dasturlash, backend arxitektura va zamonaviy texnologiyalar haqida qaydlar.'
                                : 'Notes on backend engineering, architecture, and modern web development.'}
                        </p>
                    </div>

                    <div className="space-y-4 mb-8">
                        <div className="relative">
                            <Search
                                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--mute)]"
                                size={16}
                            />
                            <input
                                type="text"
                                className="w-full pl-10 pr-4 py-2.5 rounded bg-[var(--panel)] border border-[color-mix(in_srgb,var(--mute)_30%,transparent)] focus:outline-none focus:border-[var(--gold)] transition-colors text-sm text-[var(--text)] placeholder-[var(--mute)]"
                                placeholder={lang === 'uz' ? 'Maqola qidirish...' : 'Search articles...'}
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>

                        {allTags.length > 0 && (
                            <div className="flex flex-wrap gap-2">
                                <button
                                    type="button"
                                    onClick={() => setActiveTag('')}
                                    className={`px-3 py-1 rounded text-xs font-mono font-medium transition-colors border ${
                                        activeTag === ''
                                            ? 'bg-[var(--gold)] text-[var(--bg)] border-[var(--gold)]'
                                            : 'bg-[var(--panel)] border-[color-mix(in_srgb,var(--mute)_30%,transparent)] text-[var(--mute)] hover:border-[var(--gold)]'
                                    }`}
                                >
                                    {lang === 'uz' ? 'Barchasi' : 'All'}
                                </button>
                                {allTags.map((t) => (
                                    <button
                                        key={t}
                                        type="button"
                                        onClick={() => setActiveTag(t === activeTag ? '' : t)}
                                        className={`px-3 py-1 rounded text-xs font-mono font-medium transition-colors border ${
                                            activeTag === t
                                                ? 'bg-[var(--gold)] text-[var(--bg)] border-[var(--gold)]'
                                                : 'bg-[var(--panel)] border-[color-mix(in_srgb,var(--mute)_30%,transparent)] text-[var(--mute)] hover:border-[var(--gold)]'
                                        }`}
                                    >
                                        #{t}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {loading ? (
                        <div className="space-y-4">
                            {[1, 2, 3].map((i) => (
                                <div
                                    key={i}
                                    className="h-40 bg-[var(--panel)] border border-[color-mix(in_srgb,var(--mute)_25%,transparent)] rounded-[10px] animate-pulse"
                                />
                            ))}
                        </div>
                    ) : filtered.length === 0 ? (
                        <div className="surface-panel p-14 text-center">
                            <BookOpen size={32} className="mx-auto text-[var(--mute)] mb-3" />
                            <h3 className="text-base font-semibold text-[var(--text)]">
                                {lang === 'uz' ? 'Maqolalar topilmadi' : 'No articles found'}
                            </h3>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {filtered.map((blog) => (
                                <Link to={`/blog/${blog.slug}`} key={blog.id} className="block">
                                    <article className="surface-panel overflow-hidden group">
                                        <div className="flex flex-col md:flex-row">
                                            {blog.cover_url && (
                                                <div className="md:w-56 h-44 md:h-auto shrink-0 overflow-hidden bg-[var(--bg)] border-b md:border-b-0 md:border-r border-[color-mix(in_srgb,var(--mute)_20%,transparent)]">
                                                    <img
                                                        src={blog.cover_url}
                                                        alt={blog.title}
                                                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                                                        loading="lazy"
                                                    />
                                                </div>
                                            )}

                                            <div className="p-6 flex flex-col justify-between flex-1 gap-4">
                                                <div>
                                                    <div className="flex flex-wrap items-center gap-2.5 mb-2.5">
                                                        <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--mute)]">
                                                            <Calendar size={13} />
                                                            {new Date(blog.created_at).toLocaleDateString(
                                                                lang === 'uz' ? 'uz-UZ' : 'en-US',
                                                                { year: 'numeric', month: 'short', day: 'numeric' }
                                                            )}
                                                        </span>
                                                        {(blog.tags || []).slice(0, 3).map((t) => (
                                                            <span
                                                                key={t}
                                                                className="px-2 py-0.5 rounded bg-[var(--bg)] border border-[color-mix(in_srgb,var(--mute)_25%,transparent)] font-mono text-[11px] text-[var(--gold)]"
                                                            >
                                                                #{t}
                                                            </span>
                                                        ))}
                                                    </div>

                                                    <h2 className="text-xl font-semibold text-[var(--text)] group-hover:text-[var(--gold)] transition-colors mb-2">
                                                        <LocalizedText uz={blog.title} en={blog.title_en} />
                                                    </h2>

                                                    {blog.excerpt && (
                                                        <p className="text-sm text-[var(--mute)] leading-relaxed line-clamp-2">
                                                            <LocalizedText uz={blog.excerpt} en={blog.excerpt_en} />
                                                        </p>
                                                    )}
                                                </div>

                                                <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--light)] group-hover:text-[var(--gold)] transition-colors">
                                                    {lang === 'uz' ? "To'liq o'qish" : 'Read article'}
                                                    <ArrowRight size={14} />
                                                </div>
                                            </div>
                                        </div>
                                    </article>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </section>
        </Layout>
    );
};

export default BlogPage;
