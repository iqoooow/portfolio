import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, Loader2, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/hooks';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { session } = useAuth();

    useEffect(() => {
        if (session) {
            navigate('/admin', { replace: true });
        }
    }, [session, navigate]);

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        const { error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (error) {
            toast.error(error.message);
        } else {
            toast.success('Signed in!');
            navigate('/admin');
        }
        setLoading(false);
    };

    const inputClasses =
        'w-full pl-11 pr-4 py-3 rounded bg-[var(--bg)] border border-[color-mix(in_srgb,var(--mute)_30%,transparent)] focus:outline-none focus:border-[var(--gold)] transition-colors text-sm text-[var(--text)] placeholder-[var(--mute)]';

    return (
        <div className="min-h-screen flex-center bg-[var(--bg)] text-[var(--text)] px-4">
            <div className="surface-panel p-8 sm:p-10 w-full max-w-md shadow-2xl">
                <div className="text-center mb-8">
                    <div className="w-14 h-14 border border-[var(--gold)] bg-[var(--bg)] rounded-[10px] flex-center mx-auto mb-5 text-[var(--gold)]">
                        <Lock size={26} />
                    </div>
                    <h1 className="text-3xl font-semibold tracking-[-0.028em] text-[var(--text)] mb-2">
                        Welcome Back
                    </h1>
                    <p className="text-sm text-[var(--mute)]">Sign in to manage your portfolio</p>
                </div>

                <form onSubmit={handleLogin} className="space-y-5">
                    <div>
                        <label className="text-xs font-medium text-[var(--mute)] mb-1.5 block">
                            Email Address
                        </label>
                        <div className="relative">
                            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--mute)]" size={16} />
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="admin@iqooow.dev"
                                className={inputClasses}
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="text-xs font-medium text-[var(--mute)] mb-1.5 block">
                            Password
                        </label>
                        <div className="relative">
                            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--mute)]" size={16} />
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                className={inputClasses}
                                required
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="btn-gold w-full justify-center"
                    >
                        {loading ? (
                            <>
                                <Loader2 size={18} className="animate-spin" />
                                Authenticating...
                            </>
                        ) : (
                            <>
                                Sign In
                                <ArrowRight size={16} />
                            </>
                        )}
                    </button>
                </form>

                <div className="mt-7 text-center">
                    <a
                        href="/"
                        className="text-xs font-medium text-[var(--light)] hover:text-[var(--gold)] transition-colors"
                    >
                        &larr; Back to Portfolio
                    </a>
                </div>
            </div>
        </div>
    );
};

export default Login;
