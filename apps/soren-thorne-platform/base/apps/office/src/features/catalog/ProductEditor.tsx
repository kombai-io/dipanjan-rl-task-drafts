import { Fragment, useState, type KeyboardEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Button, Checkbox, Icon, Input, Select, Textarea } from '@st/ui';
import { apiPath } from '@st/shared/browser-clock';
import { colourwayFamily } from '@st/shared/catalog-style';
import type { Product } from '@st/shared/contracts/catalog';
import type { OfficeProductEdit, OfficeRecord } from '@st/shared/contracts/office-catalog';
import { routes } from '../../routes.ts';
import { MediaPicker } from './MediaPicker.tsx';
import {
  Editor,
  errorsFor,
  lines,
  RecordState,
  useEditorChange,
  useRecords,
  useSave,
  value,
} from './records.tsx';

const tabs = [
  ['details', 'Product details'],
  ['variant', 'Variant'],
  ['sizes', 'Sizes'],
  ['images', 'Images'],
] as const;
type Section = OfficeProductEdit['section'];
const copyFields = [
  ['name', 'Product name'],
  ['description', 'Description'],
  ['details', 'Details, one per line'],
  ['materials', 'Materials'],
  ['care', 'Care'],
  ['origin', 'Origin'],
] as const;
type Errors = ReturnType<typeof errorsFor>;
type Gallery = NonNullable<Product['gallery']>;

export function officeImage(src: string) {
  return apiPath('/api/office/catalog/assets?' + new URLSearchParams({ path: src }));
}

function CopyField({
  product,
  field,
  label,
  spanish = false,
  errors,
}: {
  product: Product;
  field: (typeof copyFields)[number][0];
  label: string;
  spanish?: boolean;
  errors: Errors;
}) {
  const copy = spanish ? product.spanish : product;
  const name = (spanish ? 'spanish.' : '') + field;
  const common = {
    name,
    label: (spanish ? 'Spanish ' : 'English ') + label.toLowerCase(),
    lang: spanish ? 'es' : 'en',
    error: errors(name),
  };
  if (field === 'name' || field === 'origin')
    return <Input {...common} defaultValue={copy?.[field]} />;
  return (
    <Textarea
      {...common}
      rows={field === 'description' || field === 'details' ? 4 : 2}
      defaultValue={field === 'details' ? copy?.details?.join('\n') : copy?.[field]}
    />
  );
}

function copyFrom(form: FormData, prefix = '') {
  return {
    name: value(form, prefix + 'name'),
    description: value(form, prefix + 'description'),
    details: lines(form, prefix + 'details'),
    materials: value(form, prefix + 'materials'),
    care: value(form, prefix + 'care'),
    origin: value(form, prefix + 'origin'),
  };
}

function productChange(form: FormData, section: Section): OfficeProductEdit {
  switch (section) {
    case 'details': {
      const amount = value(form, 'price');
      return {
        section,
        brand: value(form, 'brand'),
        category: value(form, 'category'),
        isNew: form.has('isNew'),
        price: amount ? Number(amount) : NaN,
        ...copyFrom(form),
        spanish: copyFrom(form, 'spanish.'),
      };
    }
    case 'variant':
      return {
        section,
        color: value(form, 'color'),
        spanishColor: value(form, 'spanishColor'),
        swatch: value(form, 'swatch'),
      };
    case 'sizes':
      return { section, sizes: form.getAll('sizes').map((size) => String(size).trim()) };
    case 'images': {
      const gallery = form.getAll('gallery.src').map((src, index) => ({
        src: String(src).trim(),
        alt: String(form.getAll('gallery.alt')[index]).trim(),
        spanishAlt: String(form.getAll('gallery.spanishAlt')[index]).trim(),
      }));
      return { section, image: value(form, 'image'), gallery };
    }
  }
}

function DetailsFields({ product, errors }: { product: Product; errors: Errors }) {
  const catalog = useRecords<Product[]>('catalog/products');
  return (
    <RecordState query={catalog} label="catalog choices">
      {(rows) => {
        const brands = [...new Set(rows.map((row) => row.brand))].sort();
        const categories = [...new Set(rows.map((row) => row.category))].sort();
        return (
          <>
            <fieldset className="office-record-grid">
              <legend>Catalog details</legend>
              <Select
                name="brand"
                label="Brand"
                defaultValue={product.brand}
                error={errors('brand')}
              >
                {brands.map((brand) => (
                  <option key={brand}>{brand}</option>
                ))}
              </Select>
              <Select
                name="category"
                label="Category"
                defaultValue={product.category}
                error={errors('category')}
              >
                {categories.map((category) => (
                  <option key={category}>{category}</option>
                ))}
              </Select>
              <Input
                type="number"
                min={0}
                step="0.01"
                name="price"
                label="Price (USD)"
                defaultValue={product.price}
                error={errors('price')}
              />
              <Checkbox name="isNew" label="Show in new arrivals" defaultChecked={product.isNew} />
            </fieldset>
            <fieldset className="office-record-grid">
              <legend>English and Spanish copy</legend>
              {copyFields.map(([field, label]) => (
                <Fragment key={field}>
                  <CopyField product={product} field={field} label={label} errors={errors} />
                  <CopyField
                    product={product}
                    field={field}
                    label={label}
                    errors={errors}
                    spanish
                  />
                </Fragment>
              ))}
            </fieldset>
          </>
        );
      }}
    </RecordState>
  );
}

function VariantFields({ product, errors }: { product: Product; errors: Errors }) {
  const catalog = useRecords<Product[]>('catalog/products');
  return (
    <>
      <fieldset className="office-record-grid">
        <legend>Colour and swatch</legend>
        <Input
          name="color"
          label="English colour name"
          defaultValue={product.color}
          error={errors('color')}
        />
        <Input
          name="spanishColor"
          label="Spanish colour name"
          defaultValue={product.spanish?.color}
          error={errors('spanishColor')}
        />
        <Input
          name="swatch"
          label="Swatch hex value"
          defaultValue={product.swatch}
          error={errors('swatch')}
        />
        <p>
          <span className="office-record-swatch" style={{ backgroundColor: product.swatch }} />
          Saved swatch
        </p>
      </fieldset>
      <RecordState query={catalog} label="related colourways">
        {(rows) => {
          const siblings = rows.filter(
            (row) =>
              row.slug !== product.slug &&
              colourwayFamily(row.slug) === colourwayFamily(product.slug),
          );
          return (
            <div>
              <h2>Other colourways</h2>
              {siblings.length ? (
                <ul>
                  {siblings.map((row) => (
                    <li key={row.slug}>
                      <Link
                        className="link-under"
                        to={routes.url('product', { slug: row.slug }) + '?tab=variant'}
                      >
                        {row.color}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>This product has no other colourways.</p>
              )}
            </div>
          );
        }}
      </RecordState>
    </>
  );
}

function PathField({
  name,
  label,
  path,
  preview,
  context,
  error,
  onChange,
}: {
  name: string;
  label: string;
  path: string;
  preview: string;
  context: string;
  error?: string;
  onChange(path: string): void;
}) {
  const edited = useEditorChange();
  return (
    <div className="office-path-field">
      {path.startsWith('/images/') ? (
        <img src={officeImage(path)} alt={preview} width={60} height={80} />
      ) : (
        <span />
      )}
      <Input
        name={name}
        label={label}
        value={path}
        onChange={(event) => onChange(event.target.value)}
        error={error}
      />
      <MediaPicker
        context={context}
        onChoose={(chosen) => {
          onChange(chosen);
          edited();
        }}
      />
    </div>
  );
}

function GalleryFields({ product, errors }: { product: Product; errors: Errors }) {
  const [primary, setPrimary] = useState(product.image);
  const [gallery, setGallery] = useState(() =>
    (product.gallery ?? []).map((image, key) => ({ ...image, key })),
  );
  const [nextKey, setNextKey] = useState(gallery.length);
  const edited = useEditorChange();
  function setImage(key: number, field: keyof Gallery[number], value: string) {
    setGallery((current) =>
      current.map((image) => (image.key === key ? { ...image, [field]: value } : image)),
    );
  }
  return (
    <>
      <fieldset className="office-record-group">
        <legend>Primary image</legend>
        <PathField
          name="image"
          label="Primary image path"
          preview="Primary image preview"
          context="the primary image"
          path={primary}
          onChange={setPrimary}
          error={errors('image')}
        />
      </fieldset>
      <fieldset className="office-record-group">
        <legend>Gallery</legend>
        <p>Use paths in /images/. Additional images need alternative text in both languages.</p>
        {gallery.map((image, index) => (
          <div key={image.key} className="office-record-grid office-record-gallery-image">
            <PathField
              name="gallery.src"
              label={'Gallery image ' + (index + 1) + ' path'}
              preview={'Gallery image ' + (index + 1) + ' preview'}
              context={'gallery image ' + (index + 1)}
              path={image.src}
              onChange={(path) => setImage(image.key, 'src', path)}
              error={errors('gallery.' + index + '.src')}
            />
            <Input
              name="gallery.alt"
              label={'Gallery image ' + (index + 1) + ' English alternative text'}
              value={image.alt}
              onChange={(event) => setImage(image.key, 'alt', event.target.value)}
              error={errors('gallery.' + index + '.alt')}
            />
            <Input
              name="gallery.spanishAlt"
              lang="es"
              label={'Gallery image ' + (index + 1) + ' Spanish alternative text'}
              value={image.spanishAlt}
              onChange={(event) => setImage(image.key, 'spanishAlt', event.target.value)}
              error={errors('gallery.' + index + '.spanishAlt')}
            />
            <div>
              <Button
                variant="outline"
                onClick={() => {
                  setGallery((current) => current.filter((item) => item.key !== image.key));
                  edited();
                }}
              >
                Remove image {index + 1}
              </Button>
            </div>
          </div>
        ))}
        {gallery.length < 6 && (
          <div>
            <Button
              variant="outline"
              onClick={() => {
                setGallery((current) => [
                  ...current,
                  { key: nextKey, src: '', alt: '', spanishAlt: '' },
                ]);
                setNextKey(nextKey + 1);
                edited();
              }}
            >
              Add image
            </Button>
          </div>
        )}
      </fieldset>
    </>
  );
}

function SizeFields({ product, errors }: { product: Product; errors: Errors }) {
  const [sizes, setSizes] = useState(product.sizes);
  const [draft, setDraft] = useState('');
  const [problem, setProblem] = useState('');
  const edited = useEditorChange();
  function update(next: string[]) {
    setSizes(next);
    edited();
  }
  function move(index: number, by: number) {
    const next = [...sizes];
    [next[index], next[index + by]] = [next[index + by], next[index]];
    update(next);
  }
  function add() {
    const size = draft.trim();
    if (!size) return setProblem('Enter a size.');
    if (size.length > 160) return setProblem('Use up to 160 characters.');
    if (sizes.length >= 20) return setProblem('A product can have up to 20 sizes.');
    if (sizes.some((item) => item.toLowerCase() === size.toLowerCase()))
      return setProblem(size + ' is already in the list.');
    update([...sizes, size]);
    setDraft('');
    setProblem('');
  }
  function enter(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    add();
  }
  return (
    <fieldset className="office-record-group">
      <legend>Sizes shown on the storefront</legend>
      <ol className="office-size-list" aria-label="Sizes in display order">
        {sizes.map((size, index) => (
          <li key={size}>
            <span>{size}</span>
            <button
              type="button"
              aria-label={'Move ' + size + ' earlier'}
              disabled={index === 0}
              onClick={() => move(index, -1)}
            >
              <Icon name="arrowLeft" size={14} />
            </button>
            <button
              type="button"
              aria-label={'Move ' + size + ' later'}
              disabled={index === sizes.length - 1}
              onClick={() => move(index, 1)}
            >
              <Icon name="arrowRight" size={14} />
            </button>
            <button
              type="button"
              aria-label={'Remove ' + size}
              disabled={sizes.length === 1}
              onClick={() => update(sizes.filter((item) => item !== size))}
            >
              <Icon name="close" size={14} />
            </button>
            <input type="hidden" name="sizes" value={size} />
          </li>
        ))}
      </ol>
      <div className="office-size-add">
        <Input
          label="Add a size"
          value={draft}
          onChange={(event) => {
            setDraft(event.target.value);
            setProblem('');
          }}
          onKeyDown={enter}
          error={problem || errors('sizes')}
        />
        <Button variant="outline" onClick={add}>
          Add size
        </Button>
      </div>
      <p>
        Sizes show on the product page in this order. Stock quantities come from the shop system.
      </p>
    </fieldset>
  );
}

export function ProductEditor({
  path,
  entry,
  reload,
}: {
  path: string;
  entry: OfficeRecord<Product>;
  reload(): Promise<unknown>;
}) {
  const [params, setParams] = useSearchParams();
  const section = tabs.find(([tab]) => tab === params.get('tab'))?.[0] ?? 'details';
  const save = useSave<OfficeProductEdit, OfficeRecord<Product>>(path);
  const errors = errorsFor(save.error);
  const product = entry.record;

  return (
    <>
      <nav className="office-record-nav" aria-label="Product editor">
        {tabs.map(([tab, label]) => (
          <Link
            key={tab}
            className="link-under"
            aria-current={section === tab ? 'page' : undefined}
            to={{ search: tab === 'details' ? '' : '?tab=' + tab }}
            onClick={(event) => {
              if (
                event.metaKey ||
                event.ctrlKey ||
                event.shiftKey ||
                event.altKey ||
                event.button !== 0
              )
                return;
              event.preventDefault();
              save.reset();
              setParams(tab === 'details' ? {} : { tab });
            }}
          >
            {label}
          </Link>
        ))}
      </nav>
      <div className="office-product-editor">
        <Editor
          key={section}
          save={save}
          reload={reload}
          revision={entry.revision}
          submit={(form) =>
            save.mutate({ revision: entry.revision, record: productChange(form, section) })
          }
        >
          {section === 'details' && <DetailsFields product={product} errors={errors} />}
          {section === 'variant' && <VariantFields product={product} errors={errors} />}
          {section === 'sizes' && <SizeFields product={product} errors={errors} />}
          {section === 'images' && <GalleryFields product={product} errors={errors} />}
        </Editor>
      </div>
    </>
  );
}
