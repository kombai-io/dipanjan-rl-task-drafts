import { PageMeta } from '../../layout/PageMeta.tsx';
import { type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Icon } from '@st/ui';

export type Locale = 'en' | 'es';
type Crumb = { label: string; href: string };

export function usePublicLocale() {
  const { t, i18n } = useTranslation('public');
  const locale: Locale = i18n.resolvedLanguage === 'es' ? 'es' : 'en';
  return { t, locale };
}

export function PublicPage({
  title,
  description,
  parent,
  children,
}: {
  title: string;
  description?: string;
  parent?: Crumb;
  children: ReactNode;
}) {
  const { t } = usePublicLocale();

  return (
    <>
      <PageMeta title={parent ? title + ' · ' + parent.label : title} description={description} />
      <nav className="public-crumbs crumbs micro wrap" aria-label={t('breadcrumb')}>
        <a href="/">{t('shell:brand')}</a>
        <span aria-hidden="true"> / </span>
        {parent && (
          <>
            <a href={parent.href}>{parent.label}</a>
            <span aria-hidden="true"> / </span>
          </>
        )}
        <span aria-current="page">{title}</span>
      </nav>
      {children}
    </>
  );
}

export function MissingPublicPage() {
  const { t } = usePublicLocale();
  return (
    <PublicPage title={t('notFound')}>
      <section className="public-heading wrap">
        <h1 className="h-page">{t('notFound')}</h1>
        <p>{t('missingIntro')}</p>
        <div className="public-recovery-links">
          <PublicLink href="/">{t('goHome')}</PublicLink>
          <PublicLink href="/help">{t('help')}</PublicLink>
        </div>
      </section>
    </PublicPage>
  );
}

export function PublicLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className="link-arrow small" href={href}>
      {children} <Icon name="arrowRight" size={14} />
    </a>
  );
}

export function editorialDate(
  value: string,
  locale: Locale,
  options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' },
) {
  return new Intl.DateTimeFormat(locale === 'es' ? 'es-US' : 'en-US', {
    ...options,
    timeZone: 'UTC',
  }).format(new Date(value + 'T12:00:00Z'));
}
