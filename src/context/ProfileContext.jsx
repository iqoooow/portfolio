import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { ProfileContext } from './hooks';

export const ProfileProvider = ({ children }) => {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    const refreshProfile = useCallback(async () => {
        try {
            const { data } = await supabase.from('profile').select('*').single();
            if (data) setProfile(data);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        refreshProfile();
    }, [refreshProfile]);

    return (
        <ProfileContext.Provider value={{ profile, loading, refreshProfile }}>
            {children}
        </ProfileContext.Provider>
    );
};
