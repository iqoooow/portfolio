import { Globe } from 'lucide-react';
import { useLanguage } from '../../context/hooks';

const LanguageToggle = () => {
    const { lang, toggleLang } = useLanguage();
    const isEn = lang === 'en';

    return (
        <button
            type="button"
            role="switch"
            aria-checked={isEn}
            onClick={toggleLang}
            title={isEn ? 'Language: EN (switch to UZ)' : 'Til: UZ (EN ga o‘tkazish)'}
            aria-label={isEn ? 'Current language English, switch to Uzbek' : 'Hozirgi til O‘zbekcha, Inglizchaga o‘tkazish'}
            className="globe-switch"
        >
            <span className="globe-switch-label" data-active={!isEn}>
                UZ
            </span>
            <span className="globe-switch-label" data-active={isEn}>
                EN
            </span>
            <span
                aria-hidden="true"
                data-lang={lang}
                className="globe-knob-3d"
            >
                <Globe size={16} strokeWidth={1.9} />
            </span>
        </button>
    );
};

export default LanguageToggle;
