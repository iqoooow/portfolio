import { useEffect, useState } from 'react';

const CACHE_PREFIX = 'iq_tr_uz_en_v1:';
const memoryCache = new Map();
const inflightRequests = new Map();

// Common tech/brand terms and Uzbek technical words that should stay untouched or map cleanly
const EXACT_TECH_MAP = {
    'veb-sayt yaratish': 'Website Development',
    'telegram bot yaratish': 'Telegram Bot Development',
    'ilova yaratish': 'App Development',
    'backend api yaratish': 'Backend API Development',
    'ma’lumotlar bazasi dizayni': 'Database Design',
    "ma'lumotlar bazasi dizayni": 'Database Design',
    'toshkent, o‘zbekiston': 'Tashkent, Uzbekistan',
    "toshkent, o'zbekiston": 'Tashkent, Uzbekistan',
};

// Known tech stack names that should never be mangled by machine translation
const TECH_KEEP_PATTERN =
    /^(react(\.js)?|next(\.js)?|vue(\.js)?|angular|svelte|node(\.js)?|express|nestjs|python|django|fastapi|flask|aiogram|php|laravel|go|golang|rust|java|spring|c\+\+|c#|typescript|javascript|html5?|css3?|tailwind(\s*css)?|sass|postgresql|postgres|mysql|sqlite|mongodb|redis|supabase|firebase|docker|kubernetes|git|github|linux|nginx|aws|vercel|figma|graphql|rest\s*api|api|sql|nosql|jwt|oauth2?)$/i;

const readCache = (key) => {
    if (memoryCache.has(key)) return memoryCache.get(key);
    try {
        const stored = localStorage.getItem(CACHE_PREFIX + key);
        if (stored) {
            memoryCache.set(key, stored);
            return stored;
        }
    } catch {
        // Ignore storage restrictions
    }
    return null;
};

const writeCache = (key, value) => {
    memoryCache.set(key, value);
    try {
        localStorage.setItem(CACHE_PREFIX + key, value);
    } catch {
        // Ignore quota errors
    }
};

const hashKey = (str) => {
    let h = 5381;
    for (let i = 0; i < str.length; i++) {
        h = (h * 33) ^ str.charCodeAt(i);
    }
    return (h >>> 0).toString(36);
};

async function translateChunk(chunk) {
    const trimmed = chunk.trim();
    if (!trimmed) return chunk;
    if (TECH_KEEP_PATTERN.test(trimmed)) return chunk;

    const exact = EXACT_TECH_MAP[trimmed.toLowerCase()];
    if (exact) return exact;

    // Try Google Translate public GTX endpoint first
    try {
        const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=uz&tl=en&dt=t&q=${encodeURIComponent(chunk)}`;
        const res = await fetch(url);
        if (res.ok) {
            const data = await res.json();
            if (Array.isArray(data?.[0])) {
                const translated = data[0].map((part) => part?.[0] || '').join('');
                if (translated.trim()) return translated;
            }
        }
    } catch {
        // Fall through to secondary provider
    }

    // Fallback: MyMemory API
    try {
        const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(chunk)}&langpair=uz|en`;
        const res = await fetch(url);
        if (res.ok) {
            const data = await res.json();
            const translated = data?.responseData?.translatedText;
            if (translated && typeof translated === 'string' && !translated.includes('MYMEMORY WARNING')) {
                return translated;
            }
        }
    } catch {
        // Ignore network errors
    }

    return chunk;
}

export async function autoTranslateUzToEn(text) {
    if (!text || typeof text !== 'string') return '';
    const trimmed = text.trim();
    if (!trimmed) return '';
    if (TECH_KEEP_PATTERN.test(trimmed)) return trimmed;

    const exact = EXACT_TECH_MAP[trimmed.toLowerCase()];
    if (exact) return exact;

    const cacheKey = hashKey(trimmed);
    const cached = readCache(cacheKey);
    if (cached) return cached;

    if (inflightRequests.has(cacheKey)) {
        return inflightRequests.get(cacheKey);
    }

    const task = (async () => {
        // Split into safe <= 700 char blocks by newlines to preserve structure
        const lines = text.split('\n');
        const batches = [];
        let current = '';

        for (const line of lines) {
            if ((current + '\n' + line).length > 700 && current) {
                batches.push(current);
                current = line;
            } else {
                current = current ? `${current}\n${line}` : line;
            }
        }
        if (current) batches.push(current);

        const translatedBatches = [];
        for (const batch of batches) {
            translatedBatches.push(await translateChunk(batch));
        }

        const result = translatedBatches.join('\n');
        if (result && result !== text) {
            writeCache(cacheKey, result);
        }
        inflightRequests.delete(cacheKey);
        return result || text;
    })();

    inflightRequests.set(cacheKey, task);
    return task;
}

export function pickLocalized(item, field, lang) {
    if (!item) return '';
    if (lang === 'en') {
        const enVal = item[`${field}_en`];
        if (typeof enVal === 'string' && enVal.trim()) return enVal;
    }
    return item[field] || '';
}

export function useLocalizedValue(uzText, enText, lang) {
    const hasExplicitEn = typeof enText === 'string' && enText.trim().length > 0;
    const [cacheEntry, setCacheEntry] = useState({ source: '', translated: '' });

    useEffect(() => {
        if (lang !== 'en' || hasExplicitEn || !uzText || !uzText.trim()) return;
        let active = true;
        autoTranslateUzToEn(uzText).then((translated) => {
            if (active && translated) {
                setCacheEntry({ source: uzText, translated });
            }
        });
        return () => {
            active = false;
        };
    }, [lang, uzText, hasExplicitEn]);

    if (lang === 'en') {
        if (hasExplicitEn) return enText;
        if (cacheEntry.source === uzText && cacheEntry.translated) {
            return cacheEntry.translated;
        }
        if (uzText && uzText.trim()) {
            const cached = readCache(hashKey(uzText.trim()));
            if (cached) return cached;
        }
    }
    return uzText || '';
}

export function isSchemaColumnError(error) {
    const msg = error?.message || '';
    return msg.includes('schema cache') || msg.includes('column') || error?.code === 'PGRST204';
}
