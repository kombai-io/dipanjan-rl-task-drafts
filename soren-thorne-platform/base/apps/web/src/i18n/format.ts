import { useTranslation } from 'react-i18next';

export function useCustomerFormats() {
  const { t, i18n } = useTranslation(['catalog', 'cart']);
  const es = i18n.resolvedLanguage === 'es';
  return {
    locale: es ? 'es-US' : 'en-US',
    sizeDescription: (size: string) =>
      es && size === 'One size' ? t('oneSize') : t('cart:size', { size }),
    sizeLabel: (size: string) => (size === 'One size' ? t('oneSize') : size),
  };
}
