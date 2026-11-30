import { useId, useState } from 'react';
import { Dialog } from '@st/ui';

type PopUpShop = { id: string; name: string; address: string; hasStock: boolean };
type Props = {
  open: boolean;
  shops: PopUpShop[];
  selected: string;
  onClose(): void;
  onSelect(id: string): void;
};

function Choice({ shops, selected, onSelect }: Pick<Props, 'shops' | 'selected' | 'onSelect'>) {
  const group = useId();
  const [choice, setChoice] = useState(selected);
  const shop = shops.find((row) => row.id === choice);
  return (
    <form
      className="old-store-choice"
      onSubmit={(event) => {
        event.preventDefault();
        if (shop) onSelect(shop.id);
      }}
    >
      <fieldset>
        <legend>Shop stock</legend>
        {shops.map((row) => (
          <label key={row.id}>
            <input
              type="radio"
              name={group}
              value={row.id}
              checked={row.id === choice}
              onChange={() => setChoice(row.id)}
            />
            <span>
              <strong>{row.name}</strong>
              <small>{row.address}</small>
            </span>
          </label>
        ))}
      </fieldset>
      {shop && !shop.hasStock && <p role="status">We can send it over from Red Hook in 2–3 days</p>}
      <button type="submit" className="btn" disabled={!shop}>
        Use this shop
      </button>
    </form>
  );
}

export function StoreSwitcher({ open, onClose, shops, selected, onSelect }: Props) {
  return (
    <Dialog open={open} onClose={onClose} heading="Choose a shop" closeLabel="Close">
      {open && <Choice key={selected} shops={shops} selected={selected} onSelect={onSelect} />}
    </Dialog>
  );
}
