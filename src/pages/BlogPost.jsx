import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useLanguage } from '../context/hooks';
import { Calendar, ArrowLeft, Clock, Share2 } from 'lucide-react';
import Layout from '../components/layout/Layout';
import SEO from '../components/SEO';
import toast from 'react-hot-toast';
import { useLocalizedValue } from '../lib/i18n';

const BlogPost = () => {
    const { slug } = useParams();
    const [blog, setBlog] = useState(null);
    const [loading, setLoading] = useState(true);
    const { lang } = useLanguage();

    const localizedTitle = useLocalizedValue(blog?.title || '', blog?.title_en, lang);
    const localizedExcerpt = useLocalizedValue(blog?.excerpt || '', blog?.excerpt_en, lang);
    const localizedContent = useLocalizedValue(blog?.content || '', blog?.content_en, lang);

    useEffect(() => {
        const fetchPost = async () => {
            try {
                const { data, error } = await supabase
                    .from('blogs')
                    .select('*')
                    .eq('slug', slug)
                    .eq('published', true)
                    .single();

                if (!error && data) {
                    setBlog(data);
                    window.scrollTo(0, 0);
                }
            } finally {
                setLoading(false);
            }
        };
        fetchPost();
    }, [slug]);

    const handleShare = () => {
        navigator.clipboard.writeText(window.location.href);
        toast.success(lang === 'uz' ? 'Havola nusxalandi!' : 'Link copied to clipboard!');
    };

    if (loading) {
        return (
            <Layout>
                <div className="min-h-[70vh] flex-center">
                    <div className="w-6 h-6 border-2 border-[var(--gold)] border-t-transparent rounded-full animate-spin" />
                </div>
            </Layout>
        );
    }

    if (!blog) {
        return (
            <Layout>
                <div className="min-h-[70vh] flex-center flex-col text-center px-4">
                    <span className="font-mono text-xs text-[var(--gold)] uppercase tracking-wider mb-2">
                        404
                    </span>
                    <h1 className="text-3xl font-semibold tracking-[-0.028em] text-[var(--text)] mb-4">
                        {lang === 'uz' ? 'Maqola topilmadi' : 'Article not found'}
                    </h1>
                    <Link to="/blog" className="btn btn-outline">
                        <ArrowLeft size={16} />
                        {lang === 'uz' ? 'Blogga qaytish' : 'Back to Blog'}
                    </Link>
                </div>
            </Layout>
        );
    }

    const readMinutes = Math.max(1, Math.ceil((localizedContent || '').length / 1000));
    const lastEdited = blog.updated_at || blog.created_at;

    return (
        <Layout>
            <SEO
                title={`${localizedTitle} — iqooow`}
                description={localizedExcerpt || (localizedContent || '').slice(0, 155)}
                keywords={(blog.tags || []).join(', ')}
                image={blog.cover_url}
                article={true}
                publishedTime={blog.created_at}
                modifiedTime={lastEdited}
                tags={blog.tags || []}
                canonical={`https://www.iqooow.uz/blog/${blog.slug}`}
                structuredData={{
                    '@context': 'https://schema.org',
                    '@type': 'BlogPosting',
                    headline: blog.title,
                    description: blog.excerpt || (blog.content || '').slice(0, 155),
                    image: blog.cover_url || 'https://www.iqooow.uz/og-image.png',
                    datePublished: blog.created_at,
                    dateModified: lastEdited,
                    author: {
                        '@type': 'Person',
                        name: 'Rajabboyev Ixlos',
                        url: 'https://www.iqooow.uz/',
                    },
                    mainEntityOfPage: `https://www.iqooow.uz/blog/${blog.slug}`,
                }}
            />

            <article className="py-14 md:py-20">
                <div className="container max-w-3xl">
                    <Link
                        to="/blog"
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--mute)] hover:text-[var(--gold)] transition-colors mb-8"
                    >
                        <ArrowLeft size={16} />
                        {lang === 'uz' ? 'Barcha maqolalar' : 'All articles'}
                    </Link>

                    <header className="mb-8 pb-8 border-b border-[color-mix(in_srgb,var(--mute)_20%,transparent)]">
                        <div className="flex flex-wrap items-center gap-4 font-mono text-xs text-[var(--mute)] mb-4">
                            <span className="inline-flex items-center gap-1.5">
                                <Calendar size={14} />
                                {new Date(blog.created_at).toLocaleDateString(
                                    lang === 'uz' ? 'uz-UZ' : 'en-US',
                                    { year: 'numeric', month: 'long', day: 'numeric' }
                                )}
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <Clock size={14} />
                                {readMinutes} {lang === 'uz' ? "min o'qish" : 'min read'}
                            </span>
                            <button
                                type="button"
                                onClick={handleShare}
                                className="inline-flex items-center gap-1.5 hover:text-[var(--gold)] transition-colors ml-auto"
                            >
                                <Share2 size={14} />
                                {lang === 'uz' ? 'Ulashish' : 'Share'}
                            </button>
                        </div>

                        <h1 className="text-[clamp(2rem,4.5vw,3.2rem)] font-semibold text-[var(--text)] leading-[1.12] tracking-[-0.028em] mb-5">
                            {localizedTitle}
                        </h1>

                        {(blog.tags || []).length > 0 && (
                            <div className="flex flex-wrap gap-2">
                                {blog.tags.map((t) => (
                                    <span
                                        key={t}
                                        className="px-2.5 py-0.5 rounded bg-[var(--panel)] border border-[color-mix(in_srgb,var(--mute)_28%,transparent)] font-mono text-xs text-[var(--gold)]"
                                    >
                                        #{t}
                                    </span>
                                ))}
                            </div>
                        )}
                    </header>

                    {blog.cover_url && (
                        <div className="rounded-[10px] overflow-hidden mb-10 border border-[color-mix(in_srgb,var(--mute)_25%,transparent)] bg-[var(--panel)]">
                            <img
                                src={blog.cover_url}
                                alt={blog.title}
                                className="w-full aspect-video object-cover"
                            />
                        </div>
                    )}

                    <div className="space-y-4 text-base sm:text-lg text-[var(--mute)] leading-relaxed">
                        {(localizedContent || '').split('\n').map((para, i) =>
                            para.trim() === '' ? (
                                <br key={i} />
                            ) : (
                                <p key={i} className="text-[var(--text)]/90">
                                    {para}
                                </p>
                            )
                        )}
                    </div>

                    <footer className="mt-14 pt-6 border-t border-[color-mix(in_srgb,var(--mute)_20%,transparent)] flex flex-wrap justify-between items-center gap-4">
                        <div className="font-mono text-xs text-[var(--mute)]">
                            {lang === 'uz' ? 'Oxirgi tahrir:' : 'Updated:'}{' '}
                            {new Date(lastEdited).toLocaleDateString()}
                        </div>
                        <button type="button" onClick={handleShare} className="btn btn-outline">
                            <Share2 size={15} />
                            {lang === 'uz' ? 'Maqolani ulashish' : 'Share Article'}
                        </button>
                    </footer>
                </div>
            </article>
        </Layout>
    );
};

export default BlogPost;
