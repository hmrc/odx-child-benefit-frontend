import { i18n } from 'i18next';
import dayjs from 'dayjs';


const languageToggle = async (lang: string, i18nRef: i18n) => {
  sessionStorage.setItem('rsdk_locale', lang ?? 'en');
  dayjs.locale(lang);
  return i18nRef?.changeLanguage(lang);
};

const loadBundles = () => {
  PCore.getLocaleUtils().loadLocaleResources(['en-GB', 'cy-GB']);
};
export default languageToggle;
export { loadBundles };
