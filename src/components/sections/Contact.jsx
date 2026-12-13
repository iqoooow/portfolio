import { Mail, Phone, MessageCircle, Send, Loader2, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useLanguage, useProfile } from '../../context/hooks';
import { handleLiquidSpotlight } from '../../lib/liquid';

const COOLDOWN_MS = 30000;
const COOLDOWN_KEY = 'contact_last_submit_at';

const Contact = () => {
    const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '', website: '' });
    const [sending, setSending] = useState(false);
    const [status, setStatus] = useState(null); // null | 'success' | 'error' | 'cooldown'
    const { lang } = useLanguage();
    const { profile } = useProfile();

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (formData.website.trim() !== '') {
            setStatus('success');
            setFormData({ name: '', email: '', subject: '', message: '', website: '' });
            return;
        }

        try {
            const lastAt = Number(localStorage.getItem(COOLDOWN_KEY) || 0);
            if (Date.now() - lastAt < COOLDOWN_MS) {
                setStatus('cooldown');
                return;
            }
        } catch {
            // Ignore storage errors
        }

        const payload = {
            name: formData.name.trim(),
            email: formData.email.trim(),
            subject: formData.subject.trim(),
            message: formData.message.trim(),
        };

        if (!payload.name || !payload.email || !payload.subject || !payload.message) {
            setStatus('error');
            return;
        }

        setSending(true);
        setStatus(null);

        const { error } = await supabase.from('messages').insert([payload]);

        if (!error) {
            try {
                localStorage.setItem(COOLDOWN_KEY, String(Date.now()));
            } catch {
                // Ignore storage errors
            }
            setStatus('success');
            setFormData({ name: '', email: '', subject: '', message: '', website: '' });
        } else {
            setStatus('error');
        }
        setSending(false);
    };

    const handleChange = (e) => {
        setFormData((prev) => ({ ...prev, [e.target.id]: e.target.value }));
    };

    const publicEmail = profile?.email || 'ixashix7@gmail.com';
    const publicPhone = profile?.phone || '+998 95 580 16 00';

    const channels = [
        {
            icon: MessageCircle,
            label: 'Telegram',
            value: '@iqooow',
            href: 'https://t.me/iqooow',
            external: true,
        },
        {
            icon: Mail,
            label: 'Email',
            value: publicEmail,
            href: `mailto:${publicEmail}`,
            external: false,
        },
        {
            icon: Phone,
            label: lang === 'uz' ? 'Telefon' : 'Phone',
            value: publicPhone,
            href: `tel:${publicPhone.replace(/\s+/g, '')}`,
            external: false,
        },
    ];

    const inputClasses =
        'w-full px-3.5 py-2.5 rounded bg-[var(--bg)] border border-[color-mix(in_srgb,var(--mute)_30%,transparent)] focus:outline-none focus:border-[var(--gold)] transition-colors text-sm text-[var(--text)] placeholder-[var(--mute)]';

    return (
        <section id="contact" className="section-padding">
            <div className="container">
                <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-start">
                    {/* Left: Direct Channels */}
                    <div className="lg:col-span-5">
                        <span className="font-mono text-xs uppercase tracking-wider text-[var(--gold)] block mb-2">
                            05 / {lang === 'uz' ? 'Bog‘lanish' : 'Contact'}
                        </span>
                        <h2 className="text-[clamp(1.8rem,4vw,2.8rem)] font-semibold tracking-[-0.028em] text-[var(--text)] mb-4">
                            {lang === 'uz' ? 'Keyingi loyihani birga quramiz' : "Let's Work Together"}
                        </h2>
                        <p className="text-sm sm:text-base text-[var(--mute)] mb-8 leading-relaxed">
                            {lang === 'uz'
                                ? 'Loyihangiz haqida qisqacha yozing yoki Telegram orqali to‘g‘ridan-to‘g‘ri bog‘laning. Odatda 24 soat ichida javob beraman.'
                                : 'Share a brief overview of your project or message me directly on Telegram. I typically respond within 24 hours.'}
                        </p>

                        <div className="space-y-3">
                            {channels.map((item) => (
                                <a
                                    key={item.label}
                                    href={item.href}
                                    target={item.external ? '_blank' : undefined}
                                    rel={item.external ? 'noopener noreferrer' : undefined}
                                    onPointerMove={handleLiquidSpotlight}
                                    className="surface-panel flex items-center justify-between p-4 group"
                                >
                                    <div className="flex items-center gap-3.5">
                                        <div className="w-9 h-9 rounded border border-[color-mix(in_srgb,var(--gold)_40%,transparent)] bg-[var(--bg)] flex-center text-[var(--gold)]">
                                            <item.icon size={17} />
                                        </div>
                                        <div>
                                            <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--mute)]">
                                                {item.label}
                                            </div>
                                            <div className="text-sm font-semibold text-[var(--text)]">
                                                {item.value}
                                            </div>
                                        </div>
                                    </div>
                                    <ArrowUpRight
                                        size={16}
                                        className="text-[var(--mute)] group-hover:text-[var(--gold)] transition-colors"
                                    />
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Right: Order / Inquiry Form */}
                    <div className="lg:col-span-7">
                        <div onPointerMove={handleLiquidSpotlight} className="surface-panel p-6 sm:p-8">
                            {status === 'success' && (
                                <div className="mb-6 p-4 rounded border border-[var(--gold)] bg-[var(--bg)] flex items-start gap-3">
                                    <CheckCircle2 size={18} className="text-[var(--gold)] shrink-0 mt-0.5" />
                                    <div className="text-sm">
                                        <p className="font-semibold text-[var(--text)]">
                                            {lang === 'uz' ? 'Xabaringiz yuborildi!' : 'Message received!'}
                                        </p>
                                        <p className="text-[var(--mute)] mt-0.5">
                                            {lang === 'uz'
                                                ? 'Tez orada javob beraman. Shoshilinch bo‘lsa Telegramga yozing.'
                                                : "I'll get back to you shortly. For urgent requests, reach out on Telegram."}
                                        </p>
                                    </div>
                                </div>
                            )}

                            <form className="space-y-4" onSubmit={handleSubmit}>
                                <div className="hidden" aria-hidden="true">
                                    <label htmlFor="website">Website</label>
                                    <input
                                        id="website"
                                        type="text"
                                        value={formData.website}
                                        onChange={handleChange}
                                        tabIndex={-1}
                                        autoComplete="off"
                                    />
                                </div>

                                <div className="grid sm:grid-cols-2 gap-4">
                                    <div>
                                        <label htmlFor="name" className="block text-xs font-medium text-[var(--mute)] mb-1.5">
                                            {lang === 'uz' ? 'Ismingiz' : 'Your Name'}
                                        </label>
                                        <input
                                            id="name"
                                            type="text"
                                            value={formData.name}
                                            onChange={handleChange}
                                            placeholder={lang === 'uz' ? 'Ism familiya' : 'John Doe'}
                                            className={inputClasses}
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label htmlFor="email" className="block text-xs font-medium text-[var(--mute)] mb-1.5">
                                            {lang === 'uz' ? 'Email manzilingiz' : 'Email Address'}
                                        </label>
                                        <input
                                            id="email"
                                            type="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            placeholder="name@company.com"
                                            className={inputClasses}
                                            required
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label htmlFor="subject" className="block text-xs font-medium text-[var(--mute)] mb-1.5">
                                        {lang === 'uz' ? 'Loyiha turi / Mavzu' : 'Project Type / Subject'}
                                    </label>
                                    <input
                                        id="subject"
                                        type="text"
                                        value={formData.subject}
                                        onChange={handleChange}
                                        placeholder={lang === 'uz' ? 'Masalan: Backend API yoki Telegram bot' : 'e.g. Backend API or Web Platform'}
                                        className={inputClasses}
                                        required
                                    />
                                </div>

                                <div>
                                    <label htmlFor="message" className="block text-xs font-medium text-[var(--mute)] mb-1.5">
                                        {lang === 'uz' ? 'Loyiha tafsilotlari' : 'Project Details'}
                                    </label>
                                    <textarea
                                        id="message"
                                        rows="5"
                                        value={formData.message}
                                        onChange={handleChange}
                                        placeholder={
                                            lang === 'uz'
                                                ? 'Maqsad, muddat va asosiy talablar haqida qisqacha yozing...'
                                                : 'Briefly describe your goals, scope, and timeline...'
                                        }
                                        className={`${inputClasses} resize-none`}
                                        required
                                    />
                                </div>

                                {status === 'error' && (
                                    <p className="text-red-400 text-xs font-medium">
                                        {lang === 'uz'
                                            ? 'Xatolik yuz berdi. Maydonlarni tekshirib qayta urining.'
                                            : 'Something went wrong. Please check all fields and try again.'}
                                    </p>
                                )}

                                {status === 'cooldown' && (
                                    <p className="text-[var(--gold)] text-xs font-medium">
                                        {lang === 'uz'
                                            ? 'Iltimos, qayta yuborishdan oldin 30 soniya kuting.'
                                            : 'Please wait 30 seconds before sending another message.'}
                                    </p>
                                )}

                                <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                    <button
                                        type="submit"
                                        disabled={sending}
                                        className={`btn-gold w-full sm:w-auto ${
                                            sending ? 'opacity-75 cursor-wait' : ''
                                        }`}
                                    >
                                        {sending ? (
                                            <>
                                                <Loader2 size={16} className="animate-spin" />
                                                {lang === 'uz' ? 'Yuborilmoqda...' : 'Sending...'}
                                            </>
                                        ) : (
                                            <>
                                                {lang === 'uz' ? 'Xabar yuborish' : 'Send Message'}
                                                <Send size={15} />
                                            </>
                                        )}
                                    </button>

                                    <a
                                        href="https://t.me/iqooow"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-xs font-medium text-[var(--light)] hover:text-[var(--gold)] text-center sm:text-right transition-colors"
                                    >
                                        {lang === 'uz' ? 'Yoki Telegramda yozing: @iqooow' : 'Or message on Telegram: @iqooow'}
                                    </a>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Contact;
