import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../lib/supabase';
import { Plus, Trash2, Save, X, BookOpen, Eye, EyeOff, Edit3, Loader2, Tag, FileText, Upload, Languages } from 'lucide-react';
import toast from 'react-hot-toast';
import { autoTranslateUzToEn, isSchemaColumnError } from '../../lib/i18n';

const emptyForm = {
    title: '',
    title_en: '',
    slug: '',
    excerpt: '',
    excerpt_en: '',
    content: '',
    content_en: '',
    cover_url: '',
    tags: [],
    published: false,
};

const BlogsManager = () => {
    const [blogs, setBlogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [translating, setTranslating] = useState(false);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [tagInput, setTagInput] = useState('');
    const [uploading, setUploading] = useState(false);

    const fetchBlogs = useCallback(async () => {
        const { data } = await supabase.from('blogs').select('*').order('created_at', { ascending: false });
        if (data) setBlogs(data);
        setLoading(false);
    }, []);

    useEffect(() => {
        fetchBlogs();
    }, [fetchBlogs]);

    const generateSlug = (title) => title.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

    const handleTitleChange = (e) => {
        const title = e.target.value;
        setForm((f) => ({ ...f, title, slug: editingId ? f.slug : generateSlug(title) }));
    };

    const addTag = () => {
        const t = tagInput.trim();
        if (!t || form.tags.includes(t)) return;
        setForm((f) => ({ ...f, tags: [...f.tags, t] }));
        setTagInput('');
    };

    const handleFileUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploading(true);
        try {
            const fileExt = file.name.split('.').pop();
            const fileName = `${Math.random()}.${fileExt}`;

            const { error: uploadError } = await supabase.storage.from('blogs').upload(fileName, file);
            if (uploadError) throw uploadError;

            const { data: { publicUrl } } = supabase.storage.from('blogs').getPublicUrl(fileName);
            setForm((f) => ({ ...f, cover_url: publicUrl }));
            toast.success('Rasm yuklandi!');
        } catch (error) {
            toast.error('Rasm yuklashda xatolik: ' + error.message);
        } finally {
            setUploading(false);
        }
    };

    const handleAutoTranslate = async () => {
        setTranslating(true);
        try {
            const [titleEn, excerptEn, contentEn] = await Promise.all([
                form.title ? autoTranslateUzToEn(form.title) : Promise.resolve(''),
                form.excerpt ? autoTranslateUzToEn(form.excerpt) : Promise.resolve(''),
                form.content ? autoTranslateUzToEn(form.content) : Promise.resolve(''),
            ]);
            setForm((prev) => ({
                ...prev,
                title_en: titleEn || prev.title_en,
                excerpt_en: excerptEn || prev.excerpt_en,
                content_en: contentEn || prev.content_en,
            }));
            toast.success('Translated to English!');
        } catch {
            toast.error('Translation failed');
        } finally {
            setTranslating(false);
        }
    };

    const openEdit = (blog) => {
        setForm({
            title: blog.title || '',
            title_en: blog.title_en || '',
            slug: blog.slug || '',
            excerpt: blog.excerpt || '',
            excerpt_en: blog.excerpt_en || '',
            content: blog.content || '',
            content_en: blog.content_en || '',
            cover_url: blog.cover_url || '',
            tags: blog.tags || [],
            published: blog.published,
        });
        setEditingId(blog.id);
        setIsFormOpen(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleClose = () => {
        setIsFormOpen(false);
        setEditingId(null);
        setForm(emptyForm);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        const basePayload = {
            title: form.title,
            slug: form.slug,
            excerpt: form.excerpt,
            content: form.content,
            cover_url: form.cover_url,
            tags: form.tags,
            published: form.published,
            updated_at: new Date().toISOString(),
        };
        const fullPayload = {
            ...basePayload,
            title_en: form.title_en || '',
            excerpt_en: form.excerpt_en || '',
            content_en: form.content_en || '',
        };

        const save = (data) =>
            editingId
                ? supabase.from('blogs').update(data).eq('id', editingId)
                : supabase.from('blogs').insert([data]);

        let { error } = await save(fullPayload);
        if (error && isSchemaColumnError(error)) {
            ({ error } = await save(basePayload));
            if (!error) {
                toast.error('Saved base post. Run migration_i18n.sql for EN columns.');
                handleClose();
                fetchBlogs();
                setSaving(false);
                return;
            }
        }

        if (!error) {
            toast.success(editingId ? 'Maqola yangilandi!' : 'Maqola yaratildi!');
            handleClose();
            fetchBlogs();
        } else {
            toast.error(error.message);
        }
        setSaving(false);
    };

    const handleDelete = async (id) => {
        if (!confirm("Bu maqolani o'chirishni tasdiqlaysizmi?")) return;
        const { error } = await supabase.from('blogs').delete().eq('id', id);
        if (!error) {
            toast.success("Maqola o'chirildi!");
            fetchBlogs();
        } else {
            toast.error(error.message);
        }
    };

    const togglePublish = async (blog) => {
        const { error } = await supabase.from('blogs').update({ published: !blog.published }).eq('id', blog.id);
        if (!error) {
            toast.success(blog.published ? 'Yashirildi' : 'Nashr etildi!');
            fetchBlogs();
        } else {
            toast.error(error.message);
        }
    };

    const inputClasses =
        'w-full px-3.5 py-2.5 rounded bg-[var(--bg)] border border-[color-mix(in_srgb,var(--mute)_30%,transparent)] focus:outline-none focus:border-[var(--gold)] transition-colors text-sm text-[var(--text)]';

    if (loading) {
        return (
            <div className="animate-pulse space-y-4">
                <div className="h-10 w-48 bg-[var(--panel)] rounded" />
                {[1, 2, 3].map((i) => (
                    <div key={i} className="h-24 bg-[var(--panel)] rounded-[10px]" />
                ))}
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto pb-16">
            <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-[-0.028em] flex items-center gap-3 text-[var(--text)]">
                    <span className="w-10 h-10 rounded border border-[var(--gold)] bg-[var(--panel)] flex-center text-[var(--gold)]">
                        <BookOpen size={20} />
                    </span>
                    Blog Boshqaruvi
                </h2>
                <button
                    type="button"
                    onClick={isFormOpen ? handleClose : () => setIsFormOpen(true)}
                    className={isFormOpen ? 'btn btn-outline' : 'btn-gold !py-2.5 !px-5 text-sm'}
                >
                    {isFormOpen ? <X size={17} /> : <Plus size={17} />}
                    {isFormOpen ? 'Bekor qilish' : 'Yangi Maqola'}
                </button>
            </div>

            {isFormOpen && (
                <div className="surface-panel p-6 sm:p-8 mb-8 border-[color-mix(in_srgb,var(--gold)_40%,transparent)]">
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                        <h3 className="text-lg font-semibold text-[var(--text)]">
                            {editingId ? 'Maqolani tahrirlash' : 'Yangi Maqola'}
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
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid md:grid-cols-3 gap-4">
                            <div>
                                <label className="text-xs font-medium text-[var(--mute)] mb-1.5 block">Sarlavha (UZ)</label>
                                <input
                                    className={inputClasses}
                                    placeholder="Maqola sarlavhasi..."
                                    value={form.title}
                                    onChange={handleTitleChange}
                                    required
                                />
                            </div>
                            <div>
                                <label className="text-xs font-medium text-[var(--gold)] mb-1.5 block">Title (EN)</label>
                                <input
                                    className={inputClasses}
                                    placeholder="English article title..."
                                    value={form.title_en}
                                    onChange={(e) => setForm((f) => ({ ...f, title_en: e.target.value }))}
                                />
                            </div>
                            <div>
                                <label className="text-xs font-medium text-[var(--mute)] mb-1.5 block">Slug (URL)</label>
                                <input
                                    className={`${inputClasses} font-mono`}
                                    value={form.slug}
                                    onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                                    required
                                />
                            </div>
                        </div>

                        <div className="grid md:grid-cols-2 gap-4">
                            <div>
                                <label className="text-xs font-medium text-[var(--mute)] mb-1.5 block">Qisqa ta&apos;rif (UZ)</label>
                                <input
                                    className={inputClasses}
                                    placeholder="Ro'yxatda ko'rinadigan qisqa tavsif..."
                                    value={form.excerpt}
                                    onChange={(e) => setForm((f) => ({ ...f, excerpt: e.target.value }))}
                                />
                            </div>
                            <div>
                                <label className="text-xs font-medium text-[var(--gold)] mb-1.5 block">Excerpt (EN)</label>
                                <input
                                    className={inputClasses}
                                    placeholder="Short English summary..."
                                    value={form.excerpt_en}
                                    onChange={(e) => setForm((f) => ({ ...f, excerpt_en: e.target.value }))}
                                />
                            </div>
                        </div>

                        <div>
                            <label className="text-xs font-medium text-[var(--mute)] mb-1.5 block">Muqova rasmi</label>
                            <div className="flex flex-col sm:flex-row gap-4 items-start">
                                {form.cover_url ? (
                                    <div className="relative group w-full sm:w-44 h-28 rounded overflow-hidden border border-[color-mix(in_srgb,var(--mute)_30%,transparent)]">
                                        <img src={form.cover_url} className="w-full h-full object-cover" alt="Preview" />
                                        <button
                                            type="button"
                                            onClick={() => setForm((f) => ({ ...f, cover_url: '' }))}
                                            className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded"
                                        >
                                            <X size={13} />
                                        </button>
                                    </div>
                                ) : (
                                    <label className="w-full sm:w-44 h-28 rounded border border-dashed border-[color-mix(in_srgb,var(--mute)_40%,transparent)] flex flex-col items-center justify-center gap-1.5 cursor-pointer hover:border-[var(--gold)] transition-colors">
                                        {uploading ? <Loader2 className="animate-spin text-[var(--gold)]" /> : <Upload className="text-[var(--mute)]" size={18} />}
                                        <span className="text-xs text-[var(--mute)]">{uploading ? 'Yuklanmoqda...' : 'Rasm yuklash'}</span>
                                        <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} disabled={uploading} />
                                    </label>
                                )}
                                <input
                                    className={`${inputClasses} flex-1`}
                                    placeholder="Yoki rasm URL manzilini kiriting..."
                                    value={form.cover_url}
                                    onChange={(e) => setForm((f) => ({ ...f, cover_url: e.target.value }))}
                                />
                            </div>
                        </div>

                        <div>
                            <label className="text-xs font-medium text-[var(--mute)] mb-1.5 block">Teglar</label>
                            <div className="flex gap-2">
                                <input
                                    className={inputClasses}
                                    placeholder="Teg qo'shing (Enter)"
                                    value={tagInput}
                                    onChange={(e) => setTagInput(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                                />
                                <button type="button" onClick={addTag} className="btn btn-outline !px-3">
                                    <Tag size={17} />
                                </button>
                            </div>
                            <div className="flex flex-wrap gap-1.5 mt-2">
                                {form.tags.map((t) => (
                                    <span
                                        key={t}
                                        className="px-2.5 py-0.5 bg-[var(--bg)] border border-[color-mix(in_srgb,var(--gold)_40%,transparent)] text-[var(--gold)] rounded font-mono text-xs inline-flex items-center gap-1"
                                    >
                                        #{t}
                                        <button
                                            type="button"
                                            onClick={() => setForm((f) => ({ ...f, tags: f.tags.filter((x) => x !== t) }))}
                                        >
                                            <X size={12} />
                                        </button>
                                    </span>
                                ))}
                            </div>
                        </div>

                        <div className="grid md:grid-cols-2 gap-4">
                            <div>
                                <label className="text-xs font-medium text-[var(--mute)] mb-1.5 block">Maqola matni (UZ)</label>
                                <textarea
                                    className={`${inputClasses} font-mono resize-none`}
                                    placeholder="To'liq maqola matni..."
                                    rows="10"
                                    value={form.content}
                                    onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
                                    required
                                />
                            </div>
                            <div>
                                <label className="text-xs font-medium text-[var(--gold)] mb-1.5 block">Article Content (EN)</label>
                                <textarea
                                    className={`${inputClasses} font-mono resize-none`}
                                    placeholder="Full article content in English..."
                                    rows="10"
                                    value={form.content_en}
                                    onChange={(e) => setForm((f) => ({ ...f, content_en: e.target.value }))}
                                />
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                            <button
                                type="button"
                                onClick={() => setForm((f) => ({ ...f, published: !f.published }))}
                                className="inline-flex items-center gap-3 text-sm text-[var(--text)]"
                            >
                                <span
                                    className={`relative w-11 h-6 rounded-full transition-colors ${
                                        form.published ? 'bg-[var(--gold)]' : 'bg-[color-mix(in_srgb,var(--mute)_40%,transparent)]'
                                    }`}
                                >
                                    <span
                                        className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-[var(--bg)] transition-transform ${
                                            form.published ? 'translate-x-5' : 'translate-x-0'
                                        }`}
                                    />
                                </span>
                                <span>{form.published ? 'Nashr etilgan' : 'Qoralama'}</span>
                            </button>

                            <button type="submit" disabled={saving} className="btn-gold disabled:opacity-50">
                                {saving ? <Loader2 size={17} className="animate-spin" /> : <Save size={17} />}
                                {saving ? 'Saqlanmoqda...' : editingId ? 'Yangilash' : 'Saqlash'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {blogs.length === 0 ? (
                <div className="surface-panel p-14 text-center">
                    <FileText size={28} className="mx-auto text-[var(--mute)] mb-3" />
                    <h3 className="text-base font-semibold text-[var(--text)]">Hali maqolalar yo&apos;q</h3>
                </div>
            ) : (
                <div className="space-y-3">
                    {blogs.map((blog) => (
                        <div key={blog.id} className="surface-panel p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                            {blog.cover_url && (
                                <img
                                    src={blog.cover_url}
                                    alt={blog.title}
                                    className="w-full sm:w-24 h-20 object-cover rounded shrink-0"
                                />
                            )}
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                    <span
                                        className={`px-2 py-0.5 rounded font-mono text-[10px] uppercase border ${
                                            blog.published
                                                ? 'border-[var(--gold)] text-[var(--gold)]'
                                                : 'border-[color-mix(in_srgb,var(--mute)_30%,transparent)] text-[var(--mute)]'
                                        }`}
                                    >
                                        {blog.published ? 'Nashr' : 'Qoralama'}
                                    </span>
                                    <span className="font-mono text-xs text-[var(--mute)]">
                                        {new Date(blog.created_at).toLocaleDateString('uz-UZ')}
                                    </span>
                                </div>
                                <h4 className="font-semibold text-[var(--text)] truncate">{blog.title}</h4>
                                {blog.excerpt && <p className="text-sm text-[var(--mute)] truncate mt-0.5">{blog.excerpt}</p>}
                                <div className="flex flex-wrap gap-1 mt-2">
                                    {(blog.tags || []).map((t) => (
                                        <span key={t} className="font-mono text-[10px] text-[var(--gold)]">
                                            #{t}
                                        </span>
                                    ))}
                                </div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                    type="button"
                                    onClick={() => togglePublish(blog)}
                                    className="p-2 rounded text-[var(--mute)] hover:text-[var(--gold)] transition-colors"
                                    title={blog.published ? 'Unpublish' : 'Publish'}
                                >
                                    {blog.published ? <Eye size={17} /> : <EyeOff size={17} />}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => openEdit(blog)}
                                    className="p-2 rounded text-[var(--light)] hover:text-[var(--gold)] transition-colors"
                                    title="Edit"
                                >
                                    <Edit3 size={17} />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleDelete(blog.id)}
                                    className="p-2 rounded text-[var(--mute)] hover:text-red-400 transition-colors"
                                    title="Delete"
                                >
                                    <Trash2 size={17} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default BlogsManager;
