import { useEffect, lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { PageTransition } from './lib/animations';

// Layouts
import Layout from './components/layout/Layout';
import ProtectedRoute from './components/layout/ProtectedRoute';
import SEO from './components/SEO';

// Public Sections
import Hero from './components/sections/Hero';
import Portfolio from './components/sections/Portfolio';

// Lazy Loaded Sections
const Services = lazy(() => import('./components/sections/Services'));
const About = lazy(() => import('./components/sections/About'));
const Testimonials = lazy(() => import('./components/sections/Testimonials'));
const Contact = lazy(() => import('./components/sections/Contact'));

// Secondary & Admin Pages (Lazy Loaded)
const Login = lazy(() => import('./pages/admin/Login'));
const Dashboard = lazy(() => import('./pages/admin/Dashboard'));
const BlogPage = lazy(() => import('./pages/Blog'));
const BlogPost = lazy(() => import('./pages/BlogPost'));
const ResumePage = lazy(() => import('./pages/Resume'));
const NotFound = lazy(() => import('./pages/NotFound'));

const RouteFallback = () => (
  <div className="min-h-screen flex-center bg-[var(--bg)]">
    <div className="w-6 h-6 border-2 border-[var(--gold)] border-t-transparent rounded-full animate-spin" aria-label="Loading" />
  </div>
);

const SectionFallback = () => (
  <div className="py-20 flex-center">
    <div className="w-5 h-5 border-2 border-[var(--gold)] border-t-transparent rounded-full animate-spin" />
  </div>
);

const Home = () => {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": "https://www.iqooow.uz/#person",
        "name": "Rajabboyev Ixlos",
        "alternateName": ["Ixlosbek Rajabboyev", "irx", "iqooow"],
        "url": "https://www.iqooow.uz/",
        "image": "https://www.iqooow.uz/og-image.png",
        "jobTitle": "Backend & Full-Stack Software Engineer",
        "email": "mailto:ixashix7@gmail.com",
        "telephone": "+998955801600",
        "address": {
          "@type": "PostalAddress",
          "addressLocality": "Tashkent",
          "addressCountry": "UZ"
        },
        "knowsAbout": [
          "Backend Development",
          "REST API",
          "PostgreSQL",
          "Node.js",
          "Python",
          "React",
          "Telegram Bots",
          "System Architecture"
        ],
        "sameAs": [
          "https://github.com/iqoooow",
          "https://linkedin.com/in/ixlosbek-rajabboyev-b87b4539a",
          "https://t.me/iqooow",
          "https://instagram.com/rjabaev_"
        ]
      },
      {
        "@type": "WebSite",
        "@id": "https://www.iqooow.uz/#website",
        "url": "https://www.iqooow.uz/",
        "name": "irx — Rajabboyev Ixlos",
        "inLanguage": ["uz", "en"],
        "publisher": { "@id": "https://www.iqooow.uz/#person" }
      },
      {
        "@type": "ProfessionalService",
        "@id": "https://www.iqooow.uz/#service",
        "name": "irx — Freelance Backend & Web Development",
        "url": "https://www.iqooow.uz/",
        "provider": { "@id": "https://www.iqooow.uz/#person" },
        "areaServed": ["Uzbekistan", "Worldwide"],
        "serviceType": [
          "Web Application Development",
          "Backend API Architecture",
          "Telegram Bot Development",
          "Admin Panel Engineering"
        ]
      }
    ]
  };

  return (
    <Layout>
      <SEO canonical="https://www.iqooow.uz/" structuredData={structuredData} />
      <Hero />
      <Portfolio />
      <Suspense fallback={<SectionFallback />}>
        <Services />
        <About />
        <Testimonials />
        <Contact />
      </Suspense>
    </Layout>
  );
};

const ScrollToHash = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const id = hash.replace('#', '');
      const element = document.getElementById(id);
      if (element) {
        setTimeout(() => {
          element.scrollIntoView({ behavior: 'smooth' });
        }, 80);
      }
    } else if (pathname === '/') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [pathname, hash]);

  return null;
};

function App() {
  return (
    <Router>
      <ScrollToHash />
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            backgroundColor: 'var(--panel)',
            color: 'var(--text)',
            border: '1px solid color-mix(in srgb, var(--mute) 30%, transparent)',
            borderRadius: '8px',
            padding: '12px 16px',
            fontSize: '0.875rem',
          },
        }}
      />
      <Suspense fallback={<RouteFallback />}>
        <PageTransition>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/blog" element={<BlogPage />} />
            <Route path="/blog/:slug" element={<BlogPost />} />
            <Route path="/resume" element={<ResumePage />} />

            {/* Admin Routes */}
            <Route path="/admin/login" element={<Login />} />
            <Route
              path="/admin/*"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />

            {/* 404 Route */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </PageTransition>
      </Suspense>
    </Router>
  );
}

export default App;
