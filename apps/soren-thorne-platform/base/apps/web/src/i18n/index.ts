import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
const bundles = import.meta.glob<{ default: Record<string, string> }>('./{en,es}/*.json', {
  eager: true,
});
const resources: Record<string, Record<string, Record<string, string>>> = { en: {}, es: {} };
for (const [path, module] of Object.entries(bundles)) {
  const [, locale, filename] = path.split('/');
  resources[locale][filename.replace('.json', '')] = module.default;
}
let language = 'en';
try {
  language = localStorage.getItem('st-language') === 'es' ? 'es' : 'en';
} catch {}
if (location.pathname.startsWith('/newsletter/archive/')) {
  const editionLanguage = new URLSearchParams(location.search).get('lang');
  if (editionLanguage === 'en' || editionLanguage === 'es') language = editionLanguage;
}
void i18n.use(initReactI18next).init({
  resources,
  lng: language,
  fallbackLng: 'en',
  defaultNS: 'shell',
  interpolation: { escapeValue: false },
  initImmediate: false,
});
document.documentElement.lang = language;
i18n.on('languageChanged', (value) => {
  document.documentElement.lang = value;
  try {
    localStorage.setItem('st-language', value);
  } catch {}
});
export default i18n;
