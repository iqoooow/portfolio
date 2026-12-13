import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../lib/supabase';
import { Trash2, Plus, Layout, Smartphone, PenTool, Server, Share2, Database, Code, Loader2, Save, X, Edit3 } from 'lucide-react';
import toast from 'react-hot-toast';

const IconMap = {
    Layout,
    Smartphone,
    PenTool,
    Server,
    Share2,
    Database,
    Code,
};

const emptyForm = { title: '', description: '', icon: 'Code' };

const ServicesManager = () => {
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(emptyForm);

    const icons = Object.keys(IconMap);

    const fetchServices = useCallback(async () => {
        const { data } = await supabase.from('services').select('*').order('created_at', { ascending: false });
        if (data) setServices(data);
        setLoading(false);
    }, []);

    useEffect(() => {
        let active = true;
        supabase
            .from('services')
            .select('*')
            .order('created_at', { ascending: false })
            .then(({ data }) => {
                if (!active) return;
                if (data) setServices(data);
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

    const openEdit = (service) => {
        setForm({ title: service.title, description: service.description, icon: service.icon || 'Code' });
        setEditingId(service.id);
        setIsFormOpen(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        let error;
        if (editingId) {
            ({ error } = await supabase.from('services').update(form).eq('id', editingId));
        } else {
            ({ error } = await supabase.from('services').insert([form]));
        }

        if (!error) {
            toast.success(editingId ? 'Service updated!' : 'Service added!');
            handleClose();
            fetchServices();
        } else {
            toast.error(error.message);
        }
        setSaving(false);
    };

    const handleDelete = async (id) => {
        if (!confirm('Permanently decommission this service?')) return;
        const { error } = await supabase.from('services').delete().eq('id', id);
        if (!error) {
            toast.success('Service deleted!');
            fetchServices();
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
                <div className="grid md:grid-cols-2 gap-6">
                    {[1, 2].map((i) => (
                        <div key={i} className="h-40 bg-[var(--panel)] rounded-[10px]" />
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
                        <Layout size={20} />
                    </span>
                    Service Catalog
                </h2>
                <button
                    type="button"
                    onClick={isFormOpen ? handleClose : () => setIsFormOpen(true)}
                    className={isFormOpen ? 'btn btn-outline' : 'btn-gold !py-2.5 !px-5 text-sm'}
                >
                    {isFormOpen ? <X size={17} /> : <Plus size={17} />}
                    {isFormOpen ? 'Cancel' : 'Add New Service'}
                </button>
            </div>

            {isFormOpen && (
                <div className="surface-panel p-6 sm:p-8 mb-8 border-[color-mix(in_srgb,var(--gold)_40%,transparent)]">
                    <h3 className="text-lg font-semibold mb-5 text-[var(--text)]">
                        {editingId ? 'Edit Service' : 'Offer New Solution'}
                    </h3>
                    <form onSubmit={handleSubmit} className="grid md:grid-cols-2 gap-4">
                        <div>
                            <label className="text-xs font-medium text-[var(--mute)] mb-1.5 block">Service Title</label>
                            <input
                                className={inputClasses}
                                placeholder="e.g. Cloud Infrastructure"
                                value={form.title}
                                onChange={(e) => setForm({ ...form, title: e.target.value })}
                                required
                            />
                        </div>

                        <div>
                            <label className="text-xs font-medium text-[var(--mute)] mb-1.5 block">Service Icon</label>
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

                        <div className="md:col-span-2">
                            <label className="text-xs font-medium text-[var(--mute)] mb-1.5 block">Description</label>
                            <textarea
                                className={`${inputClasses} resize-none`}
                                placeholder="Explain what this service delivers..."
                                rows="3"
                                value={form.description}
                                onChange={(e) => setForm({ ...form, description: e.target.value })}
                                required
                            />
                        </div>

                        <button type="submit" disabled={saving} className="btn-gold md:col-span-2 justify-center disabled:opacity-50">
                            {saving ? <Loader2 size={17} className="animate-spin" /> : <Save size={17} />}
                            {saving ? 'Saving...' : editingId ? 'Update Service' : 'Save Service'}
                        </button>
                    </form>
                </div>
            )}

            <div className="grid md:grid-cols-2 gap-5">
                {services.length === 0 ? (
                    <div className="md:col-span-2 surface-panel p-14 text-center">
                        <Layout size={28} className="mx-auto text-[var(--mute)] mb-3" />
                        <h3 className="text-base font-semibold text-[var(--text)]">No Services Configured</h3>
                    </div>
                ) : (
                    services.map((s) => {
                        const Icon = IconMap[s.icon] || Code;
                        return (
                            <div key={s.id} className="surface-panel p-6 flex items-start gap-4">
                                <div className="w-11 h-11 rounded border border-[color-mix(in_srgb,var(--light)_40%,transparent)] bg-[var(--bg)] flex-center text-[var(--gold)] shrink-0">
                                    <Icon size={20} />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h4 className="font-semibold text-base text-[var(--text)] mb-1">{s.title}</h4>
                                    <p className="text-sm text-[var(--mute)] line-clamp-2 leading-relaxed">{s.description}</p>
                                </div>
                                <div className="flex items-center gap-1 shrink-0">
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

export default ServicesManager;
