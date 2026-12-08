import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { LanguageNavigation } from 'hmrc-gds-react-components';
import dayjs from 'dayjs';

import 'dayjs/locale/cy';

import languageToggle from '../../helpers/languageToggleHelper';
import HideOnMobileView from '../../helpers/HideOnMobileView';

const normalizeLanguageCode = (value: string | null) => {
  if (!value) {
    return null;
  }

  const lower = value.toLowerCase();
  if (lower === 'en' || lower === 'english' || lower.startsWith('en')) {
    return 'en';
  }
  if (lower === 'cy' || lower === 'welsh' || lower.startsWith('cy')) {
    return 'cy';
  }
  return null;
};

const LanguageToggle = () => {
  const { i18n } = useTranslation();
  const defaultLang =
    normalizeLanguageCode(sessionStorage.getItem('rsdk_locale')) ||
    normalizeLanguageCode(i18n.language) ||
    'en';
  const [selectedLang, setSelectedLang] = useState(defaultLang);

  const changeLanguage = async (e, lang: 'en' | 'cy') => {
    e.preventDefault();
    document.body.focus();
    if (lang === selectedLang) {
      return;
    }

    setSelectedLang(lang);
    await languageToggle(lang, i18n);

    const pCore = typeof window !== 'undefined' ? (window as any).PCore : undefined;
    if (pCore) {
      pCore.getEnvironmentInfo().setLocale(`${lang}_GB`);
      pCore.getPubSubUtils().publish('languageToggleTriggered', { language: lang, localeRef: [] });
      pCore.getPubSubUtils().publish('forceRefreshRootComponent');
    }
  };

  useEffect(() => {
    const currentLang = normalizeLanguageCode(i18n.language);
    if (currentLang && currentLang !== selectedLang) {
      setSelectedLang(currentLang);
    }
  }, [i18n.language, selectedLang]);

  useEffect(() => {
    // Sync dayjs and sessionStorage with selectedLang
    sessionStorage.setItem('rsdk_locale', selectedLang);
    dayjs.locale(selectedLang);
    document.documentElement.lang = selectedLang;
  }, [selectedLang]);

  return (
    <HideOnMobileView>
      <LanguageNavigation.Root
        aria-label={
          selectedLang === 'cy'
            ? 'Switcher iaith'
            : 'Language switcher'
        }
        className='language-navigation'
      >
        <LanguageNavigation.List>
          <LanguageNavigation.ListItem>
            <LanguageNavigation.Item
              lang='en'
              href='?lang=en'
              current={selectedLang === 'en'}
              languageDescriptionText='Change the language to English'
              announcementText='Language changed to English'
              onClick={e => changeLanguage(e, 'en')}
            >
              ENG
            </LanguageNavigation.Item>
          </LanguageNavigation.ListItem>

          <LanguageNavigation.ListItem>
            <LanguageNavigation.Item
              lang='cy'
              href='?lang=cy'
              current={selectedLang === 'cy'}
              languageDescriptionText="- Newid yr iaith i'r Gymraeg"
              announcementText='Iaith wedi newid i Gymraeg'
              onClick={e => changeLanguage(e, 'cy')}
            >
              CYM
            </LanguageNavigation.Item>
          </LanguageNavigation.ListItem>
        </LanguageNavigation.List>
      </LanguageNavigation.Root>
    </HideOnMobileView>
  );
};

export default LanguageToggle;
