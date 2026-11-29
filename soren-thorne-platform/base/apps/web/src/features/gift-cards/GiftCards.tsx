import { PageMeta } from '../../layout/PageMeta.tsx';
import { useTranslation } from 'react-i18next';
import { BalanceLookup } from './BalanceLookup.tsx';
import './gift-cards.css';
import './balance.css';
export function GiftCards() {
  const { t } = useTranslation(['giftCards', 'shell']);
  return (
    <>
      <PageMeta title={t('title')} description={t('meta')} />
      <nav className="crumbs micro wrap" aria-label={t('crumb')}>
        <a href="/">{t('shell:brand')}</a> / <span>{t('title')}</span>
      </nav>
      <section className="gc wrap">
        <div className="gc-card" aria-hidden="true">
          <span className="gc-logo">
            S<span>Ø</span>REN <i>&amp;</i> THORNE
          </span>
          <span className="micro">{t('card')}</span>
        </div>
        <div className="gc-copy">
          <h1 className="h-page">{t('title')}</h1>
          <p>{t('intro')}</p>
          <ul className="small">
            {['shops', 'expiry', 'wrap', 'balance'].map((key) => (
              <li key={key}>{t(key)}</li>
            ))}
          </ul>
          <p className="small muted">{t('online')}</p>
        </div>
      </section>
      <BalanceLookup />
    </>
  );
}
