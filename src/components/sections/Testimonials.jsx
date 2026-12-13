import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useLanguage } from '../../context/hooks';
import { handleLiquidSpotlight } from '../../lib/liquid';
import { useLocalizedValue } from '../../lib/i18n';

const Testimonials = () => {
    const [items, setItems] = useState([]);
    const [activeIndex, setActiveIndex] = useState(0);
    const { lang } = useLanguage();

    const current = items[activeIndex] || null;
    const localizedContent = useLocalizedValue(current?.content || '', current?.content_en, lang);
    const localizedRole = useLocalizedValue(current?.role || '', current?.role_en, lang);

    useEffect(() => {
        const fetchTestimonials = async () => {
            const { data, error } = await supabase
                .from('testimonials')
                .select('*')
                .order('created_at', { ascending: false });

            if (!error && data) {
                setItems(data);
            }
        };

        fetchTestimonials();
    }, []);

    useEffect(() => {
        if (items.length <= 1) return;
        const interval = setInterval(() => {
            setActiveIndex((prev) => (prev + 1) % items.length);
        }, 8000);
        return () => clearInterval(interval);
    }, [items.length]);

    if (!current) {
        return null;
    }

    const next = () => {
        setActiveIndex((prev) => (prev + 1) % items.length);
    };

    const prev = () => {
        setActiveIndex((prev) => (prev - 1 + items.length) % items.length);
    };

    return (
        <section
            id="testimonials"
            className="section-padding border-b border-[color-mix(in_srgb,var(--mute)_20%,transparent)]"
        >
            <div className="container max-w-4xl">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
                    <div>
                        <span className="font-mono text-xs uppercase tracking-wider text-[var(--gold)] block mb-2">
                            04 / {lang === 'uz' ? 'Fikrlar' : 'Testimonials'}
                        </span>
                        <h2 className="text-[clamp(1.8rem,4vw,2.8rem)] font-semibold tracking-[-0.028em] text-[var(--text)]">
                            {lang === 'uz' ? 'Mijozlar fikrlari' : 'Client Feedback'}
                        </h2>
                    </div>

                    {items.length > 1 && (
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={prev}
                                aria-label="Previous testimonial"
                                className="h-9 w-9 inline-flex items-center justify-center rounded border border-[color-mix(in_srgb,var(--mute)_35%,transparent)] bg-[var(--panel)] text-[var(--mute)] hover:border-[var(--gold)] hover:text-[var(--gold)] transition-colors"
                            >
                                <ChevronLeft size={16} />
                            </button>
                            <button
                                type="button"
                                onClick={next}
                                aria-label="Next testimonial"
                                className="h-9 w-9 inline-flex items-center justify-center rounded border border-[color-mix(in_srgb,var(--mute)_35%,transparent)] bg-[var(--panel)] text-[var(--mute)] hover:border-[var(--gold)] hover:text-[var(--gold)] transition-colors"
                            >
                                <ChevronRight size={16} />
                            </button>
                        </div>
                    )}
                </div>

                <div onPointerMove={handleLiquidSpotlight} className="surface-panel p-6 sm:p-10">
                    <div className="flex gap-1 mb-5">
                        {[1, 2, 3, 4, 5].map((star) => (
                            <Star key={star} size={15} className="fill-[var(--gold)] text-[var(--gold)]" />
                        ))}
                    </div>

                    <p className="text-lg sm:text-xl font-medium leading-relaxed text-[var(--text)] mb-8">
                        &ldquo;{localizedContent}&rdquo;
                    </p>

                    <div className="flex items-center gap-3.5 pt-5 border-t border-[color-mix(in_srgb,var(--mute)_20%,transparent)]">
                        {current.image_url ? (
                            <img
                                src={current.image_url}
                                alt={current.name}
                                className="w-11 h-11 rounded-full border border-[var(--gold)] object-cover"
                            />
                        ) : (
                            <div className="w-11 h-11 rounded-full border border-[var(--gold)] bg-[var(--bg)] flex-center text-[var(--gold)] font-semibold text-sm">
                                {current.name.charAt(0)}
                            </div>
                        )}
                        <div>
                            <h4 className="font-semibold text-sm text-[var(--text)]">{current.name}</h4>
                            <span className="font-mono text-xs text-[var(--mute)]">{localizedRole}</span>
                        </div>
                    </div>

                    {items.length > 1 && (
                        <div className="flex gap-1.5 mt-6">
                            {items.map((t, idx) => (
                                <button
                                    key={t.id}
                                    type="button"
                                    onClick={() => setActiveIndex(idx)}
                                    className={`h-1.5 rounded-full transition-all duration-200 ${
                                        idx === activeIndex
                                            ? 'w-7 bg-[var(--gold)]'
                                            : 'w-2 bg-[color-mix(in_srgb,var(--mute)_40%,transparent)] hover:bg-[var(--mute)]'
                                    }`}
                                    aria-label={`Go to testimonial ${idx + 1}`}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
};

export default Testimonials;
