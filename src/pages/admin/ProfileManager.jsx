import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../lib/supabase';
import { User, Save, Upload, MapPin, Mail, Phone, Github, Linkedin, Loader2, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import { useProfile } from '../../context/hooks';

const ProfileManager = () => {
    const [profile, setProfile] = useState({});
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [saving, setSaving] = useState(false);
    const { refreshProfile } = useProfile();

    const fetchProfile = useCallback(async () => {
        const { data } = await supabase.from('profile').select('*').single();
        if (data) setProfile(data);
        setLoading(false);
    }, []);

    useEffect(() => {
        fetchProfile();
    }, [fetchProfile]);

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);

        const payload = {
            full_name: profile.full_name || '',
            role: profile.role || '',
            bio: profile.bio || '',
            email: profile.email || '',
            phone: profile.phone || '',
            location: profile.location || '',
            github_link: profile.github_link || '',
            linkedin_link: profile.linkedin_link || '',
            twitter_link: profile.twitter_link || '',
            hero_image_url: profile.hero_image_url || '',
            cv_url: profile.cv_url || '',
            updated_at: new Date().toISOString(),
        };

        try {
            let error;
            if (profile.id) {
                ({ error } = await supabase.from('profile').update(payload).eq('id', profile.id));
            } else {
                ({ error } = await supabase.from('profile').insert([payload]));
            }

            if (error) throw error;
            toast.success('Profile updated successfully!');
            await Promise.all([fetchProfile(), refreshProfile()]);
        } catch (err) {
            console.error(err);
            toast.error(err.message || 'Error updating profile.');
        } finally {
            setSaving(false);
        }
    };

    const handleChange = (e) => {
        setProfile({ ...profile, [e.target.name]: e.target.value });
    };

    const handleFileUpload = async (e, type) => {
        const file = e.target.files?.[0];
        if (!file) return;

        try {
            setUploading(true);
            const fileName = `${type}-${Date.now()}-${file.name}`;
            const bucketName = 'profile';

            const { error: uploadError } = await supabase.storage.from(bucketName).upload(fileName, file);
            if (uploadError) throw uploadError;

            const { data: { publicUrl } } = supabase.storage.from(bucketName).getPublicUrl(fileName);

            setProfile((prev) => ({
                ...prev,
                [type === 'image' ? 'hero_image_url' : 'cv_url']: publicUrl,
            }));

            toast.success(`${type === 'image' ? 'Image' : 'CV'} uploaded! Save changes to apply.`);
        } catch (error) {
            console.error(error);
            toast.error(error.message || `Error uploading ${type}.`);
        } finally {
            setUploading(false);
        }
    };

    const inputClasses =
        'w-full px-3.5 py-2.5 rounded bg-[var(--bg)] border border-[color-mix(in_srgb,var(--mute)_30%,transparent)] focus:outline-none focus:border-[var(--gold)] transition-colors text-sm text-[var(--text)]';

    if (loading) {
        return (
            <div className="animate-pulse space-y-6">
                <div className="h-10 w-48 bg-[var(--panel)] rounded" />
                <div className="h-[460px] w-full bg-[var(--panel)] rounded-[10px]" />
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto pb-12">
            <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-[-0.028em] flex items-center gap-3 text-[var(--text)]">
                    <span className="w-10 h-10 rounded border border-[var(--gold)] bg-[var(--panel)] flex-center text-[var(--gold)]">
                        <User size={20} />
                    </span>
                    Identity Settings
                </h2>
                <span className="px-3 py-1 rounded border border-[color-mix(in_srgb,var(--gold)_40%,transparent)] bg-[var(--panel)] text-xs font-mono text-[var(--gold)]">
                    Public Profile
                </span>
            </div>

            <form onSubmit={handleSave} className="surface-panel p-6 sm:p-8 space-y-6">
                <div className="flex flex-col sm:flex-row gap-6 items-center p-5 bg-[var(--bg)] rounded border border-[color-mix(in_srgb,var(--mute)_20%,transparent)]">
                    <div className="relative">
                        <div className="w-24 h-24 rounded-[10px] overflow-hidden bg-[var(--panel)] flex-center text-[var(--mute)] border border-[color-mix(in_srgb,var(--mute)_30%,transparent)]">
                            {profile.hero_image_url ? (
                                <img src={profile.hero_image_url} alt="Profile" className="w-full h-full object-cover" />
                            ) : (
                                <User size={36} />
                            )}
                        </div>
                        <label className="absolute -bottom-2 -right-2 w-8 h-8 bg-[var(--gold)] text-[var(--bg)] rounded flex-center cursor-pointer hover:opacity-90 transition-opacity">
                            <Upload size={15} />
                            <input type="file" accept="image/*" onChange={(e) => handleFileUpload(e, 'image')} className="hidden" />
                        </label>
                    </div>

                    <div className="flex-1 text-center sm:text-left">
                        <h3 className="text-base font-semibold text-[var(--text)]">Profile Avatar &amp; CV</h3>
                        <p className="text-xs text-[var(--mute)] mt-1 mb-3">Recommended size 400x400px. JPG or PNG.</p>
                        <label className="btn btn-outline !py-2 !px-4 text-xs cursor-pointer inline-flex">
                            <FileText size={14} />
                            {profile.cv_url ? 'Replace CV (PDF)' : 'Upload CV (PDF)'}
                            <input type="file" accept=".pdf" onChange={(e) => handleFileUpload(e, 'cv')} className="hidden" />
                        </label>
                    </div>
                </div>

                <div className="grid md:grid-cols-2 gap-5">
                    <div>
                        <label className="text-xs font-medium text-[var(--mute)] mb-1.5 block">Full Name</label>
                        <input
                            name="full_name"
                            value={profile.full_name || ''}
                            onChange={handleChange}
                            placeholder="Rajabboyev Ixlos"
                            className={inputClasses}
                            required
                        />
                    </div>
                    <div>
                        <label className="text-xs font-medium text-[var(--mute)] mb-1.5 block">Professional Role</label>
                        <input
                            name="role"
                            value={profile.role || ''}
                            onChange={handleChange}
                            placeholder="Backend & Full-Stack Developer"
                            className={inputClasses}
                            required
                        />
                    </div>
                </div>

                <div>
                    <label className="text-xs font-medium text-[var(--mute)] mb-1.5 block">Biography</label>
                    <textarea
                        name="bio"
                        value={profile.bio || ''}
                        onChange={handleChange}
                        rows="5"
                        placeholder="Tell clients about your work and expertise..."
                        className={`${inputClasses} resize-none`}
                    />
                </div>

                <div className="grid md:grid-cols-3 gap-5">
                    <div>
                        <label className="text-xs font-medium text-[var(--mute)] mb-1.5 block">Location</label>
                        <div className="relative">
                            <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--mute)]" size={16} />
                            <input
                                name="location"
                                value={profile.location || ''}
                                onChange={handleChange}
                                placeholder="Tashkent, Uzbekistan"
                                className={`${inputClasses} pl-10`}
                            />
                        </div>
                    </div>
                    <div>
                        <label className="text-xs font-medium text-[var(--mute)] mb-1.5 block">Public Email</label>
                        <div className="relative">
                            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--mute)]" size={16} />
                            <input
                                name="email"
                                type="email"
                                value={profile.email || ''}
                                onChange={handleChange}
                                placeholder="hello@iqooow.uz"
                                className={`${inputClasses} pl-10`}
                            />
                        </div>
                    </div>
                    <div>
                        <label className="text-xs font-medium text-[var(--mute)] mb-1.5 block">Phone</label>
                        <div className="relative">
                            <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--mute)]" size={16} />
                            <input
                                name="phone"
                                value={profile.phone || ''}
                                onChange={handleChange}
                                placeholder="+998 95 580 16 00"
                                className={`${inputClasses} pl-10`}
                            />
                        </div>
                    </div>
                </div>

                <div className="grid md:grid-cols-2 gap-5">
                    <div>
                        <label className="text-xs font-medium text-[var(--mute)] mb-1.5 block">GitHub URL</label>
                        <div className="relative">
                            <Github className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--mute)]" size={16} />
                            <input
                                name="github_link"
                                value={profile.github_link || ''}
                                onChange={handleChange}
                                placeholder="https://github.com/iqoooow"
                                className={`${inputClasses} pl-10`}
                            />
                        </div>
                    </div>
                    <div>
                        <label className="text-xs font-medium text-[var(--mute)] mb-1.5 block">LinkedIn URL</label>
                        <div className="relative">
                            <Linkedin className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--mute)]" size={16} />
                            <input
                                name="linkedin_link"
                                value={profile.linkedin_link || ''}
                                onChange={handleChange}
                                placeholder="https://linkedin.com/in/..."
                                className={`${inputClasses} pl-10`}
                            />
                        </div>
                    </div>
                </div>

                <div className="pt-2">
                    <button type="submit" disabled={saving || uploading} className="btn-gold w-full justify-center disabled:opacity-50">
                        {saving ? (
                            <>
                                <Loader2 size={18} className="animate-spin" />
                                Saving Changes...
                            </>
                        ) : (
                            <>
                                <Save size={18} />
                                Save Profile Updates
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default ProfileManager;
