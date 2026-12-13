import { Helmet } from 'react-helmet-async';
import { useLanguage } from '../context/hooks';

const BASE_URL = 'https://www.iqooow.uz';
const DEFAULT_IMAGE = `${BASE_URL}/og-image.png`;

const SEO = ({
    title,
    description,
    keywords,
    name = 'Rajabboyev Ixlos (iqooow)',
    type = 'website',
    article = false,
    publishedTime,
    modifiedTime,
    tags = [],
    image,
    canonical,
    robots = 'index, follow',
    structuredData,
}) => {
    const { lang } = useLanguage();

    const defaults =
        lang === 'uz'
            ? {
                  title: 'iqooow | Rajabboyev Ixlos — Backend & Full-Stack Engineer',
                  description:
                      "Rajabboyev Ixlos (iqooow) — Backend API, PostgreSQL ma'lumotlar bazasi, Telegram botlar va Full-Stack web-ilovalar yaratuvchi frilans dasturchi.",
                  keywords:
                      'Rajabboyev Ixlos, Ixlosbek Rajabboyev, iqooow, backend dasturchi, full stack developer, telegram bot yaratish, web sayt yaratish, react, nodejs, python, postgresql, freelance uzbekistan',
              }
            : {
                  title: 'iqooow | Rajabboyev Ixlos — Backend & Full-Stack Engineer',
                  description:
                      'Rajabboyev Ixlos (iqooow) — Freelance Backend & Full-Stack Engineer building fast web apps, REST APIs, databases, and Telegram bots.',
                  keywords:
                      'Rajabboyev Ixlos, Ixlosbek Rajabboyev, iqooow, backend engineer, full stack developer, freelance web developer, react, nodejs, python, postgresql, telegram bots',
              };

    const finalTitle = title ? (title.includes('iqooow') ? title : `${title} | iqooow`) : defaults.title;
    const finalDescription = description || defaults.description;
    const finalKeywords = keywords || defaults.keywords;
    const finalImage = image || DEFAULT_IMAGE;
    const finalType = article ? 'article' : type;

    const currentPath = typeof window !== 'undefined' ? window.location.pathname : '/';
    const finalCanonical = canonical || `${BASE_URL}${currentPath === '/' ? '/' : currentPath}`;

    return (
        <Helmet htmlAttributes={{ lang }}>
            {/* Standard metadata */}
            <title>{finalTitle}</title>
            <meta name="description" content={finalDescription} />
            <meta name="keywords" content={finalKeywords} />
            <meta name="author" content={name} />
            <meta name="robots" content={robots} />
            <link rel="canonical" href={finalCanonical} />

            {/* Open Graph */}
            <meta property="og:type" content={finalType} />
            <meta property="og:site_name" content="iqooow — Rajabboyev Ixlos" />
            <meta property="og:locale" content={lang === 'uz' ? 'uz_UZ' : 'en_US'} />
            <meta property="og:locale:alternate" content={lang === 'uz' ? 'en_US' : 'uz_UZ'} />
            <meta property="og:title" content={finalTitle} />
            <meta property="og:description" content={finalDescription} />
            <meta property="og:url" content={finalCanonical} />
            <meta property="og:image" content={finalImage} />
            <meta property="og:image:width" content="1200" />
            <meta property="og:image:height" content="630" />
            <meta property="og:image:alt" content={finalTitle} />

            {/* Article metadata */}
            {article && publishedTime && <meta property="article:published_time" content={publishedTime} />}
            {article && modifiedTime && <meta property="article:modified_time" content={modifiedTime} />}
            {article && <meta property="article:author" content={name} />}
            {article &&
                Array.isArray(tags) &&
                tags.map((tag) => <meta key={tag} property="article:tag" content={tag} />)}

            {/* Twitter / X */}
            <meta name="twitter:card" content="summary_large_image" />
            <meta name="twitter:creator" content="@iqooow" />
            <meta name="twitter:title" content={finalTitle} />
            <meta name="twitter:description" content={finalDescription} />
            <meta name="twitter:image" content={finalImage} />

            {/* JSON-LD Structured Data */}
            {structuredData && (
                <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
            )}
        </Helmet>
    );
};

export default SEO;
