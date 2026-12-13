import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../lib/supabase';
import { Trash2, Mail, Calendar, CheckSquare, Square, Trash, MailOpen } from 'lucide-react';
import toast from 'react-hot-toast';

const MessagesManager = () => {
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedIds, setSelectedIds] = useState(new Set());

    const fetchMessages = useCallback(async () => {
        setLoading(true);
        const { data } = await supabase
            .from('messages')
            .select('*')
            .order('created_at', { ascending: false });
        if (data) setMessages(data);
        setLoading(false);
    }, []);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        fetchMessages();
    }, [fetchMessages]);

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this message?')) return;
        const { error } = await supabase.from('messages').delete().eq('id', id);
        if (!error) {
            setMessages(messages.filter((m) => m.id !== id));
            setSelectedIds((prev) => {
                const newSet = new Set(prev);
                newSet.delete(id);
                return newSet;
            });
            toast.success('Message deleted');
        } else {
            toast.error(error.message || 'Failed to delete message');
        }
    };

    const handleBulkDelete = async () => {
        if (!confirm(`Are you sure you want to delete ${selectedIds.size} messages?`)) return;

        const idsToDelete = Array.from(selectedIds);
        const { error } = await supabase.from('messages').delete().in('id', idsToDelete);

        if (!error) {
            setMessages(messages.filter((m) => !selectedIds.has(m.id)));
            setSelectedIds(new Set());
            toast.success(`${idsToDelete.length} messages deleted`);
        } else {
            toast.error(error.message || 'Failed to delete messages');
        }
    };

    const toggleSelection = (id) => {
        const newSet = new Set(selectedIds);
        if (newSet.has(id)) newSet.delete(id);
        else newSet.add(id);
        setSelectedIds(newSet);
    };

    const toggleAll = () => {
        if (selectedIds.size === messages.length) setSelectedIds(new Set());
        else setSelectedIds(new Set(messages.map((m) => m.id)));
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    if (loading) {
        return (
            <div className="animate-pulse space-y-4">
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
                        <Mail size={20} />
                    </span>
                    Inbox
                </h2>

                {selectedIds.size > 0 && (
                    <button
                        type="button"
                        onClick={handleBulkDelete}
                        className="btn text-red-400 border border-red-400/40 bg-red-500/10 hover:bg-red-500/20"
                    >
                        <Trash size={15} /> Delete Selected ({selectedIds.size})
                    </button>
                )}
            </div>

            {messages.length === 0 ? (
                <div className="surface-panel p-14 text-center">
                    <MailOpen size={28} className="mx-auto text-[var(--mute)] mb-3" />
                    <h3 className="text-base font-semibold text-[var(--text)] mb-1">Inbox Zero</h3>
                    <p className="text-sm text-[var(--mute)]">No new messages.</p>
                </div>
            ) : (
                <div className="surface-panel overflow-hidden">
                    <div className="bg-[var(--bg)] px-5 py-3.5 border-b border-[color-mix(in_srgb,var(--mute)_20%,transparent)] flex items-center gap-3">
                        <button type="button" onClick={toggleAll} className="text-[var(--mute)] hover:text-[var(--gold)]">
                            {selectedIds.size === messages.length ? (
                                <CheckSquare size={18} className="text-[var(--gold)]" />
                            ) : (
                                <Square size={18} />
                            )}
                        </button>
                        <span className="font-mono text-xs text-[var(--mute)] uppercase tracking-wider">Select All</span>
                    </div>

                    <div className="divide-y divide-[color-mix(in_srgb,var(--mute)_20%,transparent)]">
                        {messages.map((msg) => {
                            const isSelected = selectedIds.has(msg.id);
                            return (
                                <div
                                    key={msg.id}
                                    className={`p-5 transition-colors ${
                                        isSelected ? 'bg-[color-mix(in_srgb,var(--gold)_10%,transparent)]' : ''
                                    }`}
                                >
                                    <div className="flex gap-3.5">
                                        <button
                                            type="button"
                                            onClick={() => toggleSelection(msg.id)}
                                            className="mt-1 text-[var(--mute)] hover:text-[var(--gold)] shrink-0"
                                        >
                                            {isSelected ? (
                                                <CheckSquare size={18} className="text-[var(--gold)]" />
                                            ) : (
                                                <Square size={18} />
                                            )}
                                        </button>

                                        <div className="flex-1 min-w-0">
                                            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 mb-2">
                                                <div className="flex flex-wrap items-center gap-2.5">
                                                    <h3 className="font-semibold text-base text-[var(--text)]">{msg.name}</h3>
                                                    <a
                                                        href={`mailto:${msg.email}`}
                                                        className="font-mono text-xs text-[var(--gold)] hover:underline"
                                                    >
                                                        {msg.email}
                                                    </a>
                                                </div>
                                                <div className="flex items-center gap-1.5 font-mono text-xs text-[var(--mute)]">
                                                    <Calendar size={12} /> {formatDate(msg.created_at)}
                                                </div>
                                            </div>

                                            <h4 className="font-medium text-sm text-[var(--text)] mb-2">
                                                {msg.subject || 'No Subject'}
                                            </h4>

                                            <div className="bg-[var(--bg)] border border-[color-mix(in_srgb,var(--mute)_20%,transparent)] p-3.5 rounded text-sm text-[var(--mute)] whitespace-pre-wrap">
                                                {msg.message}
                                            </div>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => handleDelete(msg.id)}
                                            className="p-2 text-[var(--mute)] hover:text-red-400 rounded transition-colors self-start shrink-0"
                                            title="Delete"
                                        >
                                            <Trash2 size={17} />
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
};

export default MessagesManager;
