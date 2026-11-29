import { useTranslation } from 'react-i18next';
import { InfoBox } from '@st/legacy-ui';
import '@st/legacy-ui/styles.css';
import { shopOn } from '../../shop/index.ts';

export function HelpContact() {
  const { t } = useTranslation('public');
  const shop = shopOn('red-hook');
  return (
    <InfoBox>
      <p className="small">{t('helpContact', { email: shop.contact.email, phone: shop.phone })}</p>
    </InfoBox>
  );
}
