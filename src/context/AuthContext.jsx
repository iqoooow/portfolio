import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { AuthContext } from './hooks';

export const AuthProvider = ({ children }) => {
    const [session, setSession] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;

        supabase.auth
            .getSession()
            .then(({ data: { session: currentSession } }) => {
                if (!active) return;
                setSession(currentSession);
                setLoading(false);
            })
            .catch(() => {
                if (active) setLoading(false);
            });

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, nextSession) => {
            if (active) {
                setSession(nextSession);
                setLoading(false);
            }
        });

        return () => {
            active = false;
            subscription.unsubscribe();
        };
    }, []);

    return (
        <AuthContext.Provider value={{ session, loading }}>
            {children}
        </AuthContext.Provider>
    );
};
