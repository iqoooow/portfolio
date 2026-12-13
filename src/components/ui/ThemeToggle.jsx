import { useState, useEffect } from 'react';
import { Moon, Sun } from 'lucide-react';

const STORAGE_KEY = 'portfolio_theme';

const ThemeToggle = () => {
    const [theme, setTheme] = useState(() => {
        try {
            return localStorage.getItem(STORAGE_KEY) === 'light' ? 'light' : 'dark';
        } catch {
            return 'dark';
        }
    });

    useEffect(() => {
        const root = document.documentElement;
        root.setAttribute('data-theme', theme);
        if (theme === 'dark') {
            root.classList.add('dark');
        } else {
            root.classList.remove('dark');
        }
        const metaTheme = document.querySelector('meta[name="theme-color"]:not([media])');
        if (metaTheme) {
            metaTheme.setAttribute('content', theme === 'dark' ? '#0a1020' : '#e9ecf3');
        }
        try {
            localStorage.setItem(STORAGE_KEY, theme);
        } catch {
            // Ignore storage errors
        }
    }, [theme]);

    const toggleTheme = () => {
        setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
    };

    const isDark = theme === 'dark';

    return (
        <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-pressed={!isDark}
            className="liquid-control h-9 w-9 inline-flex items-center justify-center group"
        >
            <span
                aria-hidden="true"
                className={`absolute inset-1 rounded-lg opacity-50 group-hover:opacity-100 transition-opacity duration-300 ${
                    isDark
                        ? 'bg-[radial-gradient(circle,color-mix(in_srgb,var(--gold)_24%,transparent),transparent_72%)]'
                        : 'bg-[radial-gradient(circle,color-mix(in_srgb,var(--light)_24%,transparent),transparent_72%)]'
                }`}
            />
            {isDark ? (
                <Sun
                    size={16}
                    className="relative z-10 text-[var(--gold)] transition-transform duration-300 group-hover:rotate-45"
                />
            ) : (
                <Moon
                    size={16}
                    className="relative z-10 text-[var(--light)] transition-transform duration-300 group-hover:-rotate-12"
                />
            )}
        </button>
    );
};

export default ThemeToggle;
