import { useEffect, useState } from 'react';
import { LanguageContext } from './hooks';

const STORAGE_KEY = 'lang';

const defaultLang = () => {
    if (typeof window === 'undefined') return 'uz';
    try {
        return localStorage.getItem(STORAGE_KEY) || 'uz';
    } catch {
        return 'uz';
    }
};

export const LanguageProvider = ({ children }) => {
    const [lang, setLang] = useState(defaultLang);

    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, lang);
        } catch {
            // Ignore storage errors
        }
    }, [lang]);

    const toggleLang = () => {
        setLang((prev) => (prev === 'uz' ? 'en' : 'uz'));
    };

    return (
        <LanguageContext.Provider value={{ lang, setLang, toggleLang }}>
            {children}
        </LanguageContext.Provider>
    );
};
