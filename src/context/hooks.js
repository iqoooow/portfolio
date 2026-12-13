import { createContext, useContext } from 'react';

export const AuthContext = createContext({ session: null, loading: true });
export const LanguageContext = createContext({ lang: 'uz', setLang: () => {}, toggleLang: () => {} });
export const ProfileContext = createContext({
    profile: null,
    loading: true,
    refreshProfile: async () => {},
});

export const useAuth = () => useContext(AuthContext);
export const useLanguage = () => useContext(LanguageContext);
export const useProfile = () => useContext(ProfileContext);
