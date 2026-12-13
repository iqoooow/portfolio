import { useLanguage } from '../../context/hooks';
import { useLocalizedValue } from '../../lib/i18n';

const LocalizedText = ({ uz = '', en = '', fallback = '' }) => {
    const { lang } = useLanguage();
    const value = useLocalizedValue(uz || fallback, en, lang);
    return <>{value}</>;
};

export default LocalizedText;
