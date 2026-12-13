import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../lib/supabase';
import { Trash2, Plus, Quote, Star, User, Loader2, Save, X, Edit3, Languages } from 'lucide-react';
import toast from 'react-hot-toast';
import { autoTranslateUzToEn, isSchemaColumnError } from '../../lib/i18n';

const emptyForm = {
    name: '',
    role: '',
    role_en: '',
    content: '',
    content_en: '',
    image_url: '',
};

const TestimonialsManager = () => {
    const [testimonials, setTestimonials] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [translating, setTranslating] = useState(false);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(emptyForm);

    const fetchTestimonials = useCallback(async () => {
        const { data, error } = await supabase
            .from('testimonials')
            .select('*')
            .order('created_at', { ascending: false });

        if (!error && data) setTestimonials(data);
        setLoading(false);
    }, []);

    useEffect(() => {
        let active = true;
        supabase
            .from('testimonials')
            .select('*')
            .order('created_at', { ascending: false })
            .then(({ data, error }) => {
                if (!active) return;
                if (!error && data) setTestimonials(data);
                setLoading(false);
            });
        return () => {
            active = false;
        };
    }, []);

    const handleClose = () => {
        setIsFormOpen(false);
        setEditingId(null);
        setForm(emptyForm);
    };

    const openEdit = (t) => {
        setForm({
            name: t.name || '',
            role: t.role || '',
            role_en: t.role_en || '',
            content: t.content || '',
            content_en: t.content_en || '',
            image_url: t.image_url || '',
        });
        setEditingId(t.id);
        setIsFormOpen(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleAutoTranslate = async () => {
        setTranslating(true);
        try {
            const [roleEn, contentEn] = await Promise.all([
                form.role ? autoTranslateUzToEn(form.role) : Promise.resolve(''),
                form.content ? autoTranslateUzToEn(form.content) : Promise.resolve(''),
            ]);
            setForm((prev) => ({
                ...prev,
                role_en: roleEn || prev.role_en,
                content_en: contentEn || prev.content_en,
            }));
            toast.success('Translated to English!');
        } catch {
            toast.error('Translation failed');
        } finally {
            setTranslating(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        const basePayload = {
            name: form.name,
            role: form.role,
            content: form.content,
            image_url: form.image_url,
        };
        const fullPayload = {
            ...basePayload,
            role_en: form.role_en || '',
            content_en: form.content_en || '',
        };

        const save = (data) =>
            editingId
                ? supabase.from('testimonials').update(data).eq('id', editingId)
                : supabase.from('testimonials').insert([data]);

        let { error } = await save(fullPayload);
        if (error && isSchemaColumnError(error)) {
            ({ error } = await save(basePayload));
            if (!error) {
                toast.error('Saved base testimonial. Run migration_i18n.sql for EN columns.');
                handleClose();
                fetchTestimonials();
                setSaving(false);
                return;
            }
        }

        if (!error) {
            toast.success(editingId ? 'Testimonial updated!' : 'Testimonial published!');
            handleClose();
            fetchTestimonials();
        } else {
            toast.error(error.message);
        }
        setSaving(false);
    };

    const handleDelete = async (id) => {
        if (!confirm('Delete this testimonial?')) return;
        const { error } = await supabase.from('testimonials').delete().eq('id', id);
        if (!error) {
            toast.success('Testimonial deleted!');
            fetchTestimonials();
        } else {
            toast.error(error.message);
        }
    };

    const inputClasses =
        'w-full px-3.5 py-2.5 rounded bg-[var(--bg)] border border-[color-mix(in_srgb,var(--mute)_30%,transparent)] focus:outline-none focus:border-[var(--gold)] transition-colors text-sm text-[var(--text)]';

    if (loading) {
        return (
            <div className="animate-pulse space-y-6">
                <div className="h-10 w-48 bg-[var(--panel)] rounded" />
                {[1, 2, 3].map((i) => (
                    <div key={i} className="h-32 bg-[var(--panel)] rounded-[10px]" />
                ))}
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto">
            <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-[-0.028em] flex items-center gap-3 text-[var(--text)]">
                    <span className="w-10 h-10 rounded border border-[var(--gold)] bg-[var(--panel)] flex-center text-[var(--gold)]">
                        <Quote size={20} />
                    </span>
                    Client Voices
                </h2>
                <button
                    type="button"
                    onClick={isFormOpen ? handleClose : () => setIsFormOpen(true)}
                    className={isFormOpen ? 'btn btn-outline' : 'btn-gold !py-2.5 !px-5 text-sm'}
                >
                    {isFormOpen ? <X size={17} /> : <Plus size={17} />}
                    {isFormOpen ? 'Cancel' : 'Add Testimonial'}
                </button>
            </div>

            {isFormOpen && (
                <div className="surface-panel p-6 sm:p-8 mb-8 border-[color-mix(in_srgb,var(--gold)_40%,transparent)]">
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                        <h3 className="text-lg font-semibold text-[var(--text)]">
                            {editingId ? 'Edit Testimonial' : 'New Testimonial'}
                        </h3>
                        <button
                            type="button"
                            onClick={handleAutoTranslate}
                            disabled={translating}
                            className="btn btn-outline !py-1.5 !px-3 text-xs"
                        >
                            {translating ? <Loader2 size={13} className="animate-spin" /> : <Languages size={13} />}
                            Auto-translate to EN
                        </button>
                    </div>
                    <form onSubmit={handleSubmit} className="grid md:grid-cols-2 gap-4">
                        <div className="md:col-span-2 grid md:grid-cols-3 gap-4">
                            <div>
                                <label className="text-xs font-medium text-[var(--mute)] mb-1.5 block">Client Name</label>
                                <input
                                    className={inputClasses}
                                    placeholder="e.g. Sarah Jenkins"
                                    value={form.name}
                                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label className="text-xs font-medium text-[var(--mute)] mb-1.5 block">Role (UZ)</label>
                                <input
                                    className={inputClasses}
                                    placeholder="e.g. Kompaniya direktori"
                                    value={form.role}
                                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label className="text-xs font-medium text-[var(--gold)] mb-1.5 block">Role (EN)</label>
                                <input
                                    className={inputClasses}
                                    placeholder="e.g. CEO at TechFlow"
                                    value={form.role_en}
                                    onChange={(e) => setForm({ ...form, role_en: e.target.value })}
                                />
                            </div>
                        </div>

                        <div>
                            <label className="text-xs font-medium text-[var(--mute)] mb-1.5 block">Content (UZ)</label>
                            <textarea
                                className={`${inputClasses} resize-none`}
                                placeholder="Mijoz fikri..."
                                rows="4"
                                value={form.content}
                                onChange={(e) => setForm({ ...form, content: e.target.value })}
                                required
                            />
                        </div>
                        <div>
                            <label className="text-xs font-medium text-[var(--gold)] mb-1.5 block">Content (EN)</label>
                            <textarea
                                className={`${inputClasses} resize-none`}
                                placeholder="English feedback..."
                                rows="4"
                                value={form.content_en}
                                onChange={(e) => setForm({ ...form, content_en: e.target.value })}
                            />
                        </div>

                        <div className="md:col-span-2">
                            <label className="text-xs font-medium text-[var(--mute)] mb-1.5 block">Avatar URL (Optional)</label>
                            <input
                                className={inputClasses}
                                placeholder="https://..."
                                value={form.image_url}
                                onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                            />
                        </div>

                        <button type="submit" disabled={saving} className="btn-gold md:col-span-2 justify-center disabled:opacity-50">
                            {saving ? <Loader2 size={17} className="animate-spin" /> : <Save size={17} />}
                            {saving ? 'Saving...' : editingId ? 'Update Testimonial' : 'Publish Testimonial'}
                        </button>
                    </form>
                </div>
            )}

            <div className="space-y-4">
                {testimonials.length === 0 ? (
                    <div className="surface-panel p-14 text-center">
                        <Quote size={28} className="mx-auto text-[var(--mute)] mb-3" />
                        <h3 className="text-base font-semibold text-[var(--text)]">No Voices Recorded</h3>
                    </div>
                ) : (
                    testimonials.map((t) => (
                        <div key={t.id} className="surface-panel p-6">
                            <div className="flex justify-between items-start gap-4">
                                <div className="flex items-center gap-4">
                                    {t.image_url ? (
                                        <img
                                            src={t.image_url}
                                            alt={t.name}
                                            className="w-12 h-12 rounded-full object-cover border border-[var(--gold)]"
                                        />
                                    ) : (
                                        <div className="w-12 h-12 rounded-full border border-[var(--gold)] bg-[var(--bg)] flex-center text-[var(--gold)]">
                                            <User size={20} />
                                        </div>
                                    )}
                                    <div>
                                        <div className="flex gap-1 mb-1">
                                            {[1, 2, 3, 4, 5].map((star) => (
                                                <Star key={star} size={12} className="fill-[var(--gold)] text-[var(--gold)]" />
                                            ))}
                                        </div>
                                        <h4 className="font-semibold text-base text-[var(--text)]">{t.name}</h4>
                                        <p className="font-mono text-xs text-[var(--mute)]">{t.role}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-1">
                                    <button
                                        type="button"
                                        onClick={() => openEdit(t)}
                                        className="p-2 text-[var(--light)] hover:text-[var(--gold)] rounded transition-colors"
                                        title="Edit"
                                    >
                                        <Edit3 size={16} />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleDelete(t.id)}
                                        className="p-2 text-[var(--mute)] hover:text-red-400 rounded transition-colors"
                                        title="Delete"
                                    >
                                        <Trash2 size={17} />
                                    </button>
                                </div>
                            </div>
                            <p className="mt-4 p-4 bg-[var(--bg)] rounded border border-[color-mix(in_srgb,var(--mute)_20%,transparent)] text-sm text-[var(--mute)]">
                                &ldquo;{t.content}&rdquo;
                            </p>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default TestimonialsManager;
