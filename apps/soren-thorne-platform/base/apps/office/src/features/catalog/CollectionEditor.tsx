import { useId, useState } from 'react';
import { Checkbox, Input, Select } from '@st/ui';
import type { Product } from '@st/shared/contracts/catalog';
import type { OfficeCollection } from '@st/shared/contracts/office-catalog';
import { PieceList } from './pieces.tsx';
import { errorsFor, useEditorChange, value } from './records.tsx';

export function collectionFrom(form: FormData, id: string): OfficeCollection {
  const common = { id, title: value(form, 'title'), spanishTitle: value(form, 'spanishTitle') };
  const rule = value(form, 'rule');
  if (rule === 'category')
    return { ...common, rule, categories: form.getAll('categories').map(String) };
  if (rule === 'manual') return { ...common, rule, pieces: form.getAll('pieces').map(String) };
  return { ...common, rule: 'new' };
}

export function CollectionEditor({
  record,
  products,
  errors,
}: {
  record: OfficeCollection;
  products: Product[];
  errors: ReturnType<typeof errorsFor>;
}) {
  const [rule, setRule] = useState(record.rule);
  const [checkedCategories, setCheckedCategories] = useState(
    record.rule === 'category' ? record.categories : [],
  );
  const [checkedProducts, setCheckedProducts] = useState(
    record.rule === 'manual' ? record.pieces : [],
  );
  const [filter, setFilter] = useState('');
  const categoryError = useId();
  const edited = useEditorChange();
  const categories = [...new Set(products.map((piece) => piece.category))].sort();
  const shown = filter.toLowerCase().trim();
  const visible = products.filter((piece) =>
    [piece.name, piece.brand, piece.color, piece.slug].join(' ').toLowerCase().includes(shown),
  );
  const included = products.filter((piece) =>
    rule === 'new'
      ? piece.isNew
      : rule === 'category'
        ? checkedCategories.includes(piece.category)
        : checkedProducts.includes(piece.slug),
  );
  function toggle(current: string[], item: string) {
    return current.includes(item) ? current.filter((value) => value !== item) : [...current, item];
  }

  return (
    <>
      <div className="office-record-grid">
        <Input
          name="title"
          label="English collection title"
          defaultValue={record.title}
          error={errors('title')}
        />
        <Input
          name="spanishTitle"
          label="Spanish collection title"
          defaultValue={record.spanishTitle}
          error={errors('spanishTitle')}
        />
        <Select
          label="Choose what belongs in this collection"
          name="rule"
          value={rule}
          onChange={(event) => setRule(event.target.value as OfficeCollection['rule'])}
        >
          <option value="new">New arrivals</option>
          <option value="category">Selected categories</option>
          <option value="manual">Selected products</option>
        </Select>
      </div>
      {rule === 'category' && (
        <fieldset className="office-record-group">
          <legend>Categories</legend>
          <div className="office-check-grid">
            {categories.map((category) => (
              <Checkbox
                key={category}
                label={category}
                name="categories"
                value={category}
                checked={checkedCategories.includes(category)}
                onChange={() => setCheckedCategories((current) => toggle(current, category))}
                aria-invalid={errors('categories') ? true : undefined}
                aria-describedby={errors('categories') ? categoryError : undefined}
              />
            ))}
          </div>
          {errors('categories') && (
            <p role="alert" id={categoryError}>
              {errors('categories')}
            </p>
          )}
        </fieldset>
      )}
      {rule === 'manual' && (
        <fieldset className="office-record-group">
          <legend>Products</legend>
          <Input
            label="Filter products"
            type="search"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          />
          <p role="status">{checkedProducts.length} selected</p>
          {visible.length ? (
            <ul className="office-record-members">
              {visible.map((piece) => (
                <li key={piece.slug}>
                  <Checkbox
                    label={[piece.name, piece.color, piece.brand].join(' · ')}
                    checked={checkedProducts.includes(piece.slug)}
                    onChange={() => {
                      setCheckedProducts((current) => toggle(current, piece.slug));
                      edited();
                    }}
                  />
                </li>
              ))}
            </ul>
          ) : (
            <p>No products match that filter.</p>
          )}
          {checkedProducts.map((piece) => (
            <input type="hidden" key={piece} name="pieces" value={piece} />
          ))}
          {errors('pieces') && <p role="alert">{errors('pieces')}</p>}
        </fieldset>
      )}
      <PieceList
        heading="Pieces this rule includes"
        pieces={included}
        empty="This rule includes no catalog pieces."
      />
    </>
  );
}
