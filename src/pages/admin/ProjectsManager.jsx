import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../lib/supabase';
import {
    Trash2,
    Plus,
    Save,
    ExternalLink,
    Github,
    Image as ImageIcon,
    X,
    Loader2,
    Link as LinkIcon,
    Edit3,
    Database,
    Upload,
    Languages,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { autoTranslateUzToEn, isSchemaColumnError } from '../../lib/i18n';

const emptyForm = {
    title: '',
    title_en: '',
    category: '',
    category_en: '',
    description: '',
    description_en: '',
    image_url: '',
    repo_link: '',
    demo_link: '',
    technologies: [],
};

const ProjectsManager = () => {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [translating, setTranslating] = useState(false);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [techInput, setTechInput] = useState('');
    const [uploading, setUploading] = useState(false);

    const fetchProjects = useCallback(async () => {
        const { data } = await supabase.from('projects').select('*').order('created_at', { ascending: false });
        if (data) setProjects(data);
        setLoading(false);
    }, []);

    useEffect(() => {
        fetchProjects();
    }, [fetchProjects]);

    const handleClose = () => {
        setIsFormOpen(false);
        setEditingId(null);
        setForm(emptyForm);
        setTechInput('');
    };

    const openEdit = (project) => {
        setForm({
            title: project.title || '',
            title_en: project.title_en || '',
            category: project.category || '',
            category_en: project.category_en || '',
            description: project.description || '',
            description_en: project.description_en || '',
            image_url: project.image_url || '',
            repo_link: project.repo_link || '',
            demo_link: project.demo_link || '',
            technologies: project.technologies || [],
        });
        setEditingId(project.id);
        setIsFormOpen(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleAutoTranslate = async () => {
        setTranslating(true);
        try {
            const [titleEn, categoryEn, descEn] = await Promise.all([
                form.title ? autoTranslateUzToEn(form.title) : Promise.resolve(''),
                form.category ? autoTranslateUzToEn(form.category) : Promise.resolve(''),
                form.description ? autoTranslateUzToEn(form.description) : Promise.resolve(''),
            ]);
            setForm((prev) => ({
                ...prev,
                title_en: titleEn || prev.title_en,
                category_en: categoryEn || prev.category_en,
                description_en: descEn || prev.description_en,
            }));
            toast.success('Translated to English!');
        } catch {
            toast.error('Translation failed');
        } finally {
            setTranslating(false);
        }
    };

    const addTech = () => {
        if (!techInput.trim()) return;
        if (!form.technologies.includes(techInput.trim())) {
            setForm({ ...form, technologies: [...form.technologies, techInput.trim()] });
        }
        setTechInput('');
    };

    const removeTech = (tech) => {
        setForm({ ...form, technologies: form.technologies.filter((t) => t !== tech) });
    };

    const handleFileUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploading(true);
        try {
            const fileExt = file.name.split('.').pop();
            const fileName = `${Math.random()}.${fileExt}`;

            const { error: uploadError } = await supabase.storage.from('projects').upload(fileName, file);
            if (uploadError) throw uploadError;

            const { data: { publicUrl } } = supabase.storage.from('projects').getPublicUrl(fileName);
            setForm((f) => ({ ...f, image_url: publicUrl }));
            toast.success('Rasm yuklandi!');
        } catch (error) {
            toast.error('Rasm yuklashda xatolik: ' + error.message);
        } finally {
            setUploading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        const basePayload = {
            title: form.title,
            category: form.category,
            description: form.description,
            image_url: form.image_url,
            repo_link: form.repo_link,
            demo_link: form.demo_link,
            technologies: form.technologies,
        };
        const fullPayload = {
            ...basePayload,
            title_en: form.title_en || '',
            category_en: form.category_en || '',
            description_en: form.description_en || '',
        };

        const save = (data) =>
            editingId
                ? supabase.from('projects').update(data).eq('id', editingId)
                : supabase.from('projects').insert([data]);

        let { error } = await save(fullPayload);
        if (error && isSchemaColumnError(error)) {
            ({ error } = await save(basePayload));
            if (!error) {
                toast.error('Saved base project. Run migration_i18n.sql for EN columns.');
                handleClose();
                fetchProjects();
                setSaving(false);
                return;
            }
        }

        if (!error) {
            toast.success(editingId ? 'Project updated!' : 'Project created!');
            handleClose();
            fetchProjects();
        } else {
            toast.error(error.message || 'Error saving project');
        }
        setSaving(false);
    };

    const handleDelete = async (id) => {
        if (!confirm('Permanently delete this project from portfolio?')) return;
        const { error } = await supabase.from('projects').delete().eq('id', id);
        if (!error) {
            toast.success('Project deleted!');
            fetchProjects();
        } else {
            toast.error(error.message || 'Error deleting project');
        }
    };

    const inputClasses =
        'w-full px-3.5 py-2.5 rounded bg-[var(--bg)] border border-[color-mix(in_srgb,var(--mute)_30%,transparent)] focus:outline-none focus:border-[var(--gold)] transition-colors text-sm text-[var(--text)]';

    if (loading) {
        return (
            <div className="animate-pulse space-y-6">
                <div className="h-10 w-48 bg-[var(--panel)] rounded" />
                <div className="grid md:grid-cols-2 gap-6">
                    {[1, 2].map((i) => (
                        <div key={i} className="h-64 bg-[var(--panel)] rounded-[10px]" />
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto pb-16">
            <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-[-0.028em] flex items-center gap-3 text-[var(--text)]">
                    <span className="w-10 h-10 rounded border border-[var(--gold)] bg-[var(--panel)] flex-center text-[var(--gold)]">
                        <Edit3 size={20} />
                    </span>
                    Projects Manager
                </h2>
                <button
                    type="button"
                    onClick={isFormOpen ? handleClose : () => setIsFormOpen(true)}
                    className={isFormOpen ? 'btn btn-outline' : 'btn-gold !py-2.5 !px-5 text-sm'}
                >
                    {isFormOpen ? <X size={17} /> : <Plus size={17} />}
                    {isFormOpen ? 'Close Editor' : 'New Project'}
                </button>
            </div>

            {isFormOpen && (
                <div className="surface-panel p-6 sm:p-8 mb-8 border-[color-mix(in_srgb,var(--gold)_40%,transparent)]">
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                        <h3 className="text-lg font-semibold text-[var(--text)]">
                            {editingId ? 'Edit Project' : 'New Project Specification'}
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
                    <form onSubmit={handleSubmit} className="grid md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="text-xs font-medium text-[var(--mute)] mb-1.5 block">Name (UZ)</label>
                                    <input
                                        className={inputClasses}
                                        placeholder="Onlayn do'kon"
                                        value={form.title}
                                        onChange={(e) => setForm({ ...form, title: e.target.value })}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-medium text-[var(--gold)] mb-1.5 block">Name (EN)</label>
                                    <input
                                        className={inputClasses}
                                        placeholder="E-Commerce Platform"
                                        value={form.title_en}
                                        onChange={(e) => setForm({ ...form, title_en: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="text-xs font-medium text-[var(--mute)] mb-1.5 block">Category (UZ)</label>
                                    <input
                                        className={inputClasses}
                                        placeholder="Web Ilova"
                                        value={form.category}
                                        onChange={(e) => setForm({ ...form, category: e.target.value })}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-medium text-[var(--gold)] mb-1.5 block">Category (EN)</label>
                                    <input
                                        className={inputClasses}
                                        placeholder="Web Application"
                                        value={form.category_en}
                                        onChange={(e) => setForm({ ...form, category_en: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="text-xs font-medium text-[var(--mute)] mb-1.5 block">Description (UZ)</label>
                                <textarea
                                    className={`${inputClasses} resize-none`}
                                    placeholder="Loyiha haqida o'zbekcha..."
                                    rows="4"
                                    value={form.description}
                                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                                    required
                                />
                            </div>

                            <div>
                                <label className="text-xs font-medium text-[var(--gold)] mb-1.5 block">Description (EN)</label>
                                <textarea
                                    className={`${inputClasses} resize-none`}
                                    placeholder="Project overview in English..."
                                    rows="4"
                                    value={form.description_en}
                                    onChange={(e) => setForm({ ...form, description_en: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="text-xs font-medium text-[var(--mute)] mb-1.5 block">Technology Stack</label>
                                <div className="flex gap-2">
                                    <input
                                        className={inputClasses}
                                        placeholder="Add tech (Enter)"
                                        value={techInput}
                                        onChange={(e) => setTechInput(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTech())}
                                    />
                                    <button type="button" onClick={addTech} className="btn btn-outline !px-3">
                                        <Plus size={18} />
                                    </button>
                                </div>
                                <div className="flex flex-wrap gap-1.5 mt-2.5">
                                    {form.technologies.map((t) => (
                                        <span
                                            key={t}
                                            className="px-2.5 py-0.5 rounded bg-[var(--bg)] border border-[color-mix(in_srgb,var(--gold)_40%,transparent)] text-[var(--gold)] font-mono text-xs inline-flex items-center gap-1"
                                        >
                                            {t}
                                            <button type="button" onClick={() => removeTech(t)} aria-label={`Remove ${t}`}>
                                                <X size={12} />
                                            </button>
                                        </span>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="text-xs font-medium text-[var(--mute)] mb-1.5 block">Project Artwork</label>
                                {form.image_url ? (
                                    <div className="relative group w-full h-36 rounded overflow-hidden border border-[color-mix(in_srgb,var(--mute)_30%,transparent)] mb-2.5">
                                        <img src={form.image_url} className="w-full h-full object-cover" alt="Preview" />
                                        <button
                                            type="button"
                                            onClick={() => setForm({ ...form, image_url: '' })}
                                            className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded"
                                        >
                                            <X size={14} />
                                        </button>
                                    </div>
                                ) : (
                                    <label className="w-full h-32 rounded border border-dashed border-[color-mix(in_srgb,var(--mute)_40%,transparent)] flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-[var(--gold)] transition-colors mb-2.5">
                                        {uploading ? <Loader2 className="animate-spin text-[var(--gold)]" /> : <Upload className="text-[var(--mute)]" size={20} />}
                                        <span className="text-xs text-[var(--mute)]">{uploading ? 'Uploading...' : 'Upload Project Image'}</span>
                                        <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} disabled={uploading} />
                                    </label>
                                )}
                                <div className="relative">
                                    <ImageIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--mute)]" size={16} />
                                    <input
                                        className={`${inputClasses} pl-10`}
                                        placeholder="Or paste image URL..."
                                        value={form.image_url}
                                        onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="text-xs font-medium text-[var(--mute)] mb-1.5 block">Repository</label>
                                    <div className="relative">
                                        <Github className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--mute)]" size={15} />
                                        <input
                                            className={`${inputClasses} pl-9`}
                                            placeholder="GitHub URL"
                                            value={form.repo_link}
                                            onChange={(e) => setForm({ ...form, repo_link: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="text-xs font-medium text-[var(--mute)] mb-1.5 block">Live Demo</label>
                                    <div className="relative">
                                        <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--mute)]" size={15} />
                                        <input
                                            className={`${inputClasses} pl-9`}
                                            placeholder="Live URL"
                                            value={form.demo_link}
                                            onChange={(e) => setForm({ ...form, demo_link: e.target.value })}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <button type="submit" disabled={saving} className="btn-gold md:col-span-2 justify-center disabled:opacity-50">
                            {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                            {saving ? 'Saving...' : editingId ? 'Update Project' : 'Publish Project'}
                        </button>
                    </form>
                </div>
            )}

            <div className="grid md:grid-cols-2 gap-6">
                {projects.length === 0 ? (
                    <div className="md:col-span-2 surface-panel p-14 text-center">
                        <Database size={28} className="mx-auto text-[var(--mute)] mb-3" />
                        <h3 className="text-base font-semibold text-[var(--text)]">No Projects Yet</h3>
                    </div>
                ) : (
                    projects.map((p) => (
                        <div key={p.id} className="surface-panel overflow-hidden flex flex-col">
                            <div className="h-44 relative overflow-hidden bg-[var(--bg)] border-b border-[color-mix(in_srgb,var(--mute)_20%,transparent)]">
                                <img
                                    src={p.image_url || 'https://placehold.co/800x400/121a30/ece9e2?text=Project'}
                                    alt={p.title}
                                    className="w-full h-full object-cover"
                                />
                                <span className="absolute top-3 left-3 px-2.5 py-0.5 bg-[var(--panel)] border border-[color-mix(in_srgb,var(--gold)_40%,transparent)] rounded font-mono text-[10px] uppercase text-[var(--gold)]">
                                    {p.category}
                                </span>
                                <div className="absolute top-3 right-3 flex items-center gap-1.5">
                                    <button
                                        type="button"
                                        onClick={() => openEdit(p)}
                                        className="p-2 bg-[var(--panel)] border border-[color-mix(in_srgb,var(--light)_50%,transparent)] text-[var(--light)] rounded hover:text-[var(--gold)] transition-colors"
                                        title="Edit"
                                    >
                                        <Edit3 size={14} />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleDelete(p.id)}
                                        className="p-2 bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
                                        title="Delete"
                                    >
                                        <Trash2 size={15} />
                                    </button>
                                </div>
                            </div>
                            <div className="p-5 flex-1 flex flex-col">
                                <h4 className="font-semibold text-lg text-[var(--text)] mb-0.5">{p.title}</h4>
                                {p.title_en && <p className="font-mono text-[11px] text-[var(--gold)] mb-1.5">{p.title_en}</p>}
                                <p className="text-sm text-[var(--mute)] line-clamp-2 mb-4 flex-1">{p.description}</p>
                                <div className="flex justify-between items-center pt-3 border-t border-[color-mix(in_srgb,var(--mute)_20%,transparent)]">
                                    <div className="flex gap-2 text-[var(--mute)]">
                                        {p.repo_link && <Github size={16} />}
                                        {p.demo_link && <ExternalLink size={16} />}
                                    </div>
                                    <span className="font-mono text-[11px] text-[var(--mute)]">
                                        {new Date(p.created_at).toLocaleDateString()}
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default ProjectsManager;
