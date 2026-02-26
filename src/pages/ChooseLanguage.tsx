import { IonPage } from '@ionic/react';
import { useState } from "react";
import { useHistory } from "react-router-dom";
import { LogoIcon } from "../components/icons/LogoIcon/LogoIcon";
import { flagMap, i18n, I18N_setLanguage, LanguageNameMap } from "../shared/i18n/i18n";
import { changeLanguageInStorage } from "../shared/i18n/language";
import { Languages } from "../shared/types";
import s from './ChooseLanguage.module.scss';

export const ChooseLanguage = () => {
    const history = useHistory();
    const [currentLanguage, setCurrentLanguage] = useState<Languages>(
        i18n.getLanguage() as Languages
    );
    const [isSaving, setIsSaving] = useState(false);

    const handleLanguageSelect = (lang: Languages) => {
        I18N_setLanguage(lang);
        setCurrentLanguage(lang);
    };

    const handleConfirmLanguage = async () => {
        setIsSaving(true);

        try {
            await changeLanguageInStorage(currentLanguage);
            history.replace('/home');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <IonPage data-route={`/choose-language`}>
            <div className={s['body']}>
                <div className={s['logoContainer']}>
                    <LogoIcon />
                </div>
                <h1 className={s['choosetext']}>{i18n.chooseLanguage}</h1>
                <div className={s['languages']}>
                    {Object.values(Languages).map((lang) => (
                        <div
                            key={lang}
                            className={`${s['languageBtn']} ${currentLanguage === lang ? s.active : ''}`}
                            onClick={() => handleLanguageSelect(lang)}
                        >
                            {flagMap[lang]}
                        </div>
                    ))}
                </div>
                <p className={s['selectedLanguage']}>{LanguageNameMap[currentLanguage]()}</p>

                <button
                    onClick={handleConfirmLanguage}
                    className={s['choosebtn']}
                    disabled={isSaving}
                >
                    {i18n.choose}
                </button>
            </div>
        </IonPage>
    );
};
