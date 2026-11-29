import { useLayoutEffect } from 'react';
import { useTranslation } from 'react-i18next';

export function PageMeta({ title, description }: { title?: string; description?: string }) {
  const { t } = useTranslation('shell');
  const pageTitle = title ? title + ' · ' + t('brand') : t('defaultTitle');
  const summary = description ?? t('defaultDescription');
  useLayoutEffect(() => {
    document.title = pageTitle;
    const tag = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (tag) tag.content = summary;
  }, [pageTitle, summary]);
  return null;
}
