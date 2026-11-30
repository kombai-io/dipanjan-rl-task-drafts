import type { LabelChart } from '@st/shared/contracts/sizing';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Dialog } from '../feedback.tsx';
import './size-guide.css';

const shoes = {
  columns: ['37', '38', '39', '40'],
  rows: [
    ['US', '6.5', '7.5', '8.5', '9.5'],
    ['foot', '23.7', '24.4', '25.1', '25.8'],
  ],
};
const clothing = {
  columns: ['XS', 'S', 'M', 'L'],
  rows: [
    ['US', '0–2', '4–6', '8–10', '12'],
    ['bust', '82', '88', '94', '100'],
    ['waist', '66', '72', '78', '84'],
  ],
};

export function SizeGuide({
  footwear,
  open,
  close,
}: {
  footwear: boolean;
  open: boolean;
  close(): void;
}) {
  const { t } = useTranslation('product');
  return (
    <Dialog open={open} title={t('sizeGuide')} close={close}>
      <SizeChart footwear={footwear} id="product-size-guide" />
    </Dialog>
  );
}
export function SizeChart({
  footwear,
  chart,
  id,
}: {
  footwear: boolean;
  chart?: LabelChart | null;
  id?: string;
}) {
  const { t, i18n } = useTranslation('product');
  const [units, setUnits] = useState<'cm' | 'in'>('cm');
  const general = footwear ? shoes : clothing;
  const columns = chart?.columns ?? general.columns;
  const rows = chart?.rows.map((row) => [row.measure, ...row.values]) ?? general.rows;
  const number = new Intl.NumberFormat(i18n.language, { maximumFractionDigits: 1 });
  return (
    <div className="sizeguide" id={id}>
      <div className="sizeguide-units" role="group" aria-label={t('units')}>
        {(['cm', 'in'] as const).map((value) => (
          <button
            className="btn-outline"
            key={value}
            type="button"
            aria-pressed={value === units}
            onClick={() => setUnits(value)}
          >
            {t(value === 'cm' ? 'centimetres' : 'inches')}
          </button>
        ))}
      </div>
      <table>
        <thead>
          <tr>
            <th scope="col">{footwear && 'EU'}</th>
            {columns.map((value) => (
              <th scope="col" key={value}>
                {value}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, ...values]) => (
            <tr key={label}>
              <th scope="row">
                {label === 'US' ? label : units === 'cm' ? t(label) : t(label + 'In')}
              </th>
              {values.map((value, index) => (
                <td key={columns[index]}>
                  {label !== 'US' && units === 'in' ? number.format(Number(value) / 2.54) : value}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="small muted">{t('between')}</p>
    </div>
  );
}
