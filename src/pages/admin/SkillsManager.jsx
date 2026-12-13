import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../lib/supabase';
import { Trash2, Plus, Code, Globe, Server, Database, Boxes, Loader2, Save, X, Edit3 } from 'lucide-react';
import toast from 'react-hot-toast';

const IconMap = {
    Code,
    Globe,
    Server,
    Database,
    Boxes,
};

const emptyForm = { name: '', percentage: 50, icon: 'Code' };

const SkillsManager = () => {
    const [skills, setSkills] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);
    const [isFormOpen, setIsFormOpen] = useState(false);

    const icons = Object.keys(IconMap);

    const fetchSkills = useCallback(async () => {
        const { data } = await supabase.from('skills').select('*').order('percentage', { ascending: false });
        if (data) setSkills(data);
        setLoading(false);
    }, []);

    useEffect(() => {
        let active = true;
        supabase
            .from('skills')
            .select('*')
            .order('percentage', { ascending: false })
            .then(({ data }) => {
                if (!active) return;
                if (data) setSkills(data);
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

    const openEdit = (skill) => {
        setForm({ name: skill.name, percentage: skill.percentage, icon: skill.icon || 'Code' });
        setEditingId(skill.id);
        setIsFormOpen(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        let error;
        if (editingId) {
            ({ error } = await supabase.from('skills').update(form).eq('id', editingId));
        } else {
            ({ error } = await supabase.from('skills').insert([form]));
        }

        if (!error) {
            toast.success(editingId ? 'Skill updated!' : 'Skill added!');
            handleClose();
            fetchSkills();
        } else {
            toast.error(error.message);
        }
        setSaving(false);
    };

    const handleDelete = async (id) => {
        if (!confirm('Permanently remove this skill?')) return;
        const { error } = await supabase.from('skills').delete().eq('id', id);
        if (!error) {
            toast.success('Skill removed!');
            fetchSkills();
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
                <div className="grid md:grid-cols-2 gap-4">
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="h-24 bg-[var(--panel)] rounded-[10px]" />
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto">
            <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-[-0.028em] flex items-center gap-3 text-[var(--text)]">
                    <span className="w-10 h-10 rounded border border-[var(--gold)] bg-[var(--panel)] flex-center text-[var(--gold)]">
                        <Code size={20} />
                    </span>
                    Skill Arsenal
                </h2>
                <button
                    type="button"
                    onClick={isFormOpen ? handleClose : () => setIsFormOpen(true)}
                    className={isFormOpen ? 'btn btn-outline' : 'btn-gold !py-2.5 !px-5 text-sm'}
                >
                    {isFormOpen ? <X size={17} /> : <Plus size={17} />}
                    {isFormOpen ? 'Cancel' : 'Add New Skill'}
                </button>
            </div>

            {isFormOpen && (
                <div className="surface-panel p-6 sm:p-8 mb-8 border-[color-mix(in_srgb,var(--gold)_40%,transparent)]">
                    <h3 className="text-lg font-semibold mb-5 text-[var(--text)]">
                        {editingId ? 'Edit Skill' : 'Define New Skill'}
                    </h3>
                    <form onSubmit={handleSubmit} className="grid md:grid-cols-4 gap-4 items-end">
                        <div className="md:col-span-2">
                            <label className="text-xs font-medium text-[var(--mute)] mb-1.5 block">Skill Name</label>
                            <input
                                className={inputClasses}
                                placeholder="e.g. React, Python, PostgreSQL"
                                value={form.name}
                                onChange={(e) => setForm({ ...form, name: e.target.value })}
                                required
                            />
                        </div>

                        <div>
                            <label className="text-xs font-medium text-[var(--mute)] mb-1.5 block">
                                Proficiency ({form.percentage}%)
                            </label>
                            <div className="px-3.5 py-2.5 rounded bg-[var(--bg)] border border-[color-mix(in_srgb,var(--mute)_30%,transparent)]">
                                <input
                                    type="range"
                                    min="0"
                                    max="100"
                                    value={form.percentage}
                                    onChange={(e) => setForm({ ...form, percentage: parseInt(e.target.value, 10) })}
                                    className="w-full accent-[var(--gold)]"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="text-xs font-medium text-[var(--mute)] mb-1.5 block">Fallback Icon</label>
                            <select
                                className={inputClasses}
                                value={form.icon}
                                onChange={(e) => setForm({ ...form, icon: e.target.value })}
                            >
                                {icons.map((icon) => (
                                    <option key={icon} value={icon}>
                                        {icon}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <button type="submit" disabled={saving} className="btn-gold md:col-span-4 justify-center disabled:opacity-50">
                            {saving ? <Loader2 size={17} className="animate-spin" /> : <Save size={17} />}
                            {saving ? 'Saving...' : editingId ? 'Update Skill' : 'Save Skill'}
                        </button>
                    </form>
                </div>
            )}

            <div className="grid md:grid-cols-2 gap-4">
                {skills.length === 0 ? (
                    <div className="md:col-span-2 surface-panel p-12 text-center">
                        <p className="text-sm text-[var(--mute)]">No skills added yet.</p>
                    </div>
                ) : (
                    skills.map((s) => {
                        const Icon = IconMap[s.icon] || Code;
                        return (
                            <div key={s.id} className="surface-panel p-5 flex justify-between items-center group">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded border border-[color-mix(in_srgb,var(--gold)_35%,transparent)] bg-[var(--bg)] flex-center flex-col text-[var(--gold)]">
                                        <Icon size={18} />
                                        <span className="font-mono text-[10px]">{s.percentage}%</span>
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-base text-[var(--text)]">{s.name}</h4>
                                        <div className="w-32 h-1.5 bg-[var(--bg)] rounded-full mt-2 overflow-hidden">
                                            <div className="h-full bg-[var(--gold)] rounded-full" style={{ width: `${s.percentage}%` }} />
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-1">
                                    <button
                                        type="button"
                                        onClick={() => openEdit(s)}
                                        className="p-2 text-[var(--light)] hover:text-[var(--gold)] rounded transition-colors"
                                        title="Edit"
                                    >
                                        <Edit3 size={16} />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleDelete(s.id)}
                                        className="p-2 text-[var(--mute)] hover:text-red-400 rounded transition-colors"
                                        title="Remove"
                                    >
                                        <Trash2 size={17} />
                                    </button>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
};

export default SkillsManager;
