import type { ReactNode } from 'react';
import { Link, Navigate, useLocation, useParams } from 'react-router-dom';
import { Input, Select, Price, Textarea } from '@st/ui';
import { catalogSlug, type Product } from '@st/shared/contracts/catalog';
import type {
  OfficeBrand,
  OfficeCollection,
  OfficeRecord,
} from '@st/shared/contracts/office-catalog';
import { routes } from '../../routes.ts';
import { CollectionEditor, collectionFrom } from './CollectionEditor.tsx';
import { countries } from './countries.ts';
import { PieceList } from './pieces.tsx';
import { officeImage, ProductEditor } from './ProductEditor.tsx';
import {
  Editor,
  errorsFor,
  PageHeader,
  RecordNav,
  RecordState,
  RecordTable,
  useRecords,
  useSave,
  value,
} from './records.tsx';

const catalogLinks = [
  { to: routes.paths.products, label: 'Products' },
  { to: routes.paths.images, label: 'Media library' },
  { to: routes.paths.brands, label: 'Brands' },
  { to: routes.paths.collections, label: 'Collections' },
  { to: routes.paths.translations, label: 'Translations' },
  { to: routes.paths.merch, label: 'Merchandising grid' },
];

export function CatalogNav() {
  return <RecordNav label="Catalog tools" links={catalogLinks} />;
}

export function CatalogHeader({ title, actions }: { title: string; actions?: ReactNode }) {
  return <PageHeader title={title} actions={actions} tabs={<CatalogNav />} />;
}

export function ProductsPage() {
  const products = useRecords<Product[]>('catalog/products');
  return (
    <>
      <CatalogHeader title="Products" />
      <RecordState query={products} label="catalog">
        {(rows) => (
          <div className="office-products">
            <RecordTable
              caption="Catalog"
              rows={rows}
              rowKey={(piece) => piece.slug}
              searchText={(piece) =>
                [piece.name, piece.brand, piece.color, piece.slug, ...piece.sizes].join(' ')
              }
              empty="The catalog is empty."
              columns={[
                {
                  label: 'Photo',
                  sortable: false,
                  value: (piece) => piece.image,
                  content: (piece) => (
                    <img
                      className="office-record-thumbnail"
                      src={officeImage(piece.image)}
                      alt=""
                      width={36}
                      height={48}
                      loading="lazy"
                    />
                  ),
                },
                {
                  label: 'Product',
                  value: (piece) => piece.name,
                  content: (piece) => (
                    <Link className="link-under" to={routes.url('product', { slug: piece.slug })}>
                      {piece.name}
                    </Link>
                  ),
                },
                {
                  label: 'Brand',
                  value: (piece) => piece.brand,
                  content: (piece) => (
                    <Link
                      className="link-under"
                      to={routes.url('brand', { id: catalogSlug(piece.brand) })}
                    >
                      {piece.brand}
                    </Link>
                  ),
                },
                { label: 'Colour', value: (piece) => piece.color },
                {
                  label: 'Swatch',
                  value: (piece) => piece.swatch,
                  content: (piece) => (
                    <span className="office-swatch-cell">
                      <span
                        className="office-record-swatch"
                        style={{ backgroundColor: piece.swatch }}
                      />
                      {piece.swatch}
                    </span>
                  ),
                },
                { label: 'Sizes', value: (piece) => piece.sizes.join(', ') },
                {
                  label: 'Price',
                  value: (piece) => piece.price,
                  content: (piece) => <Price amount={piece.price} />,
                  num: true,
                },
              ]}
            />
          </div>
        )}
      </RecordState>
    </>
  );
}

export function CatalogHomePage() {
  return <ProductsPage />;
}

/** Colours and sizes are columns of the products table and tabs of the product editor. */
function ToProducts() {
  const { search } = useLocation();
  return <Navigate replace to={{ pathname: routes.paths.products, search }} />;
}
export function VariantsPage() {
  return <ToProducts />;
}
export function SizesPage() {
  return <ToProducts />;
}

export function ProductPage() {
  const { slug = '' } = useParams();
  const path = 'catalog/products/' + encodeURIComponent(slug);
  const query = useRecords<OfficeRecord<Product>>(path);
  return (
    <>
      <PageHeader
        title={query.data?.record.name ?? 'Product'}
        parent={catalogLinks[0]}
        image={
          query.data && (
            <img
              className="office-page-image"
              src={officeImage(query.data.record.image)}
              alt=""
              width={45}
              height={60}
            />
          )
        }
      />
      <RecordState query={query} label="product">
        {(entry) => (
          <ProductEditor
            key={entry.id}
            path={path}
            entry={entry}
            reload={() => query.refetch({ throwOnError: true })}
          />
        )}
      </RecordState>
    </>
  );
}

export function BrandsPage() {
  const brands = useRecords<OfficeRecord<OfficeBrand>[]>('catalog/brands');
  return (
    <>
      <CatalogHeader title="Brands" />
      <RecordState query={brands} label="brands">
        {(rows) => (
          <RecordTable
            caption="Catalog brands"
            rows={rows}
            rowKey={(row) => row.id}
            searchText={(row) => row.record.name}
            empty="There are no catalog brands."
            columns={[
              {
                label: 'Brand',
                value: (row) => row.record.name,
                content: (row) => (
                  <Link className="link-under" to={routes.url('brand', { id: row.id })}>
                    {row.record.name}
                  </Link>
                ),
              },
              { label: 'English note', value: (row) => row.record.note },
            ]}
          />
        )}
      </RecordState>
    </>
  );
}

export function BrandPage() {
  const { id = '' } = useParams();
  const path = 'catalog/brands/' + encodeURIComponent(id);
  const query = useRecords<OfficeRecord<OfficeBrand>>(path);
  const products = useRecords<Product[]>('catalog/products');
  const save = useSave<OfficeBrand, OfficeRecord<OfficeBrand>>(path);
  const errors = errorsFor(save.error);
  return (
    <>
      <PageHeader
        title={query.data?.record.name ?? 'Brand'}
        parent={{ to: routes.paths.brands, label: 'Brands' }}
      />
      <RecordState query={query} label="brand">
        {({ record, revision }) => (
          <Editor
            save={save}
            revision={revision}
            reload={() => query.refetch({ throwOnError: true })}
            submit={(form) =>
              save.mutate({
                revision,
                record: {
                  ...record,
                  name: value(form, 'name'),
                  city: value(form, 'city') || undefined,
                  country: value(form, 'country') || undefined,
                  online: value(form, 'online') === 'true',
                  note: value(form, 'note'),
                  spanishNote: value(form, 'spanishNote'),
                },
              })
            }
          >
            <div className="office-record-grid">
              <Input
                name="name"
                label="Display name"
                defaultValue={record.name}
                error={errors('name')}
              />
              <Input
                name="city"
                label="Studio city"
                defaultValue={record.city}
                error={errors('city')}
              />
              <Select
                name="country"
                label="Country"
                defaultValue={record.country ?? ''}
                error={errors('country')}
              >
                <option value="">Not set</option>
                {record.country && !countries().some((c) => c.code === record.country) && (
                  <option value={record.country}>{record.country}</option>
                )}
                {countries().map((country) => (
                  <option key={country.code} value={country.code}>
                    {country.name}
                  </option>
                ))}
              </Select>
              <Select
                name="online"
                label="Directory link"
                defaultValue={String(record.online ?? true)}
              >
                <option value="true">Online label</option>
                <option value="false">In-shop label</option>
              </Select>
              <Textarea
                name="note"
                label="English brand note"
                rows={5}
                defaultValue={record.note}
                error={errors('note')}
              />
              <Textarea
                name="spanishNote"
                label="Spanish brand note"
                rows={5}
                defaultValue={record.spanishNote}
                error={errors('spanishNote')}
              />
            </div>
          </Editor>
        )}
      </RecordState>
      {query.data && products.data && (
        <PieceList
          heading="Pieces"
          colour
          pieces={products.data.filter((piece) => catalogSlug(piece.brand) === id)}
          empty="No catalog pieces carry this brand."
        />
      )}
    </>
  );
}

const collectionRules = {
  new: 'New arrivals',
  category: 'Selected categories',
  manual: 'Selected products',
};
export function CollectionsPage() {
  const collections = useRecords<OfficeRecord<OfficeCollection>[]>('catalog/collections');
  return (
    <>
      <CatalogHeader title="Collections" />
      <RecordState query={collections} label="collections">
        {(rows) => (
          <RecordTable
            caption="Catalog collections"
            rows={rows}
            rowKey={(row) => row.id}
            searchText={(row) => row.record.title + ' ' + row.record.spanishTitle}
            empty="There are no catalog collections."
            columns={[
              {
                label: 'Collection',
                value: (row) => row.record.title,
                content: (row) => (
                  <Link className="link-under" to={routes.url('collection', { id: row.id })}>
                    {row.record.title}
                  </Link>
                ),
              },
              { label: 'Spanish title', value: (row) => row.record.spanishTitle },
              { label: 'Membership', value: (row) => collectionRules[row.record.rule] },
            ]}
          />
        )}
      </RecordState>
    </>
  );
}

export function CollectionPage() {
  const { id = '' } = useParams();
  const path = 'catalog/collections/' + encodeURIComponent(id);
  const query = useRecords<OfficeRecord<OfficeCollection>>(path);
  const products = useRecords<Product[]>('catalog/products');
  const save = useSave<OfficeCollection, OfficeRecord<OfficeCollection>>(path);
  const errors = errorsFor(save.error);
  return (
    <>
      <PageHeader
        title={query.data?.record.title ?? 'Collection'}
        parent={{ to: routes.paths.collections, label: 'Collections' }}
      />
      <RecordState query={query} label="collection">
        {({ record, revision }) => (
          <RecordState query={products} label="products">
            {(rows) => (
              <Editor
                save={save}
                revision={revision}
                reload={() => query.refetch({ throwOnError: true })}
                submit={(form) => save.mutate({ revision, record: collectionFrom(form, id) })}
              >
                <CollectionEditor record={record} products={rows} errors={errors} />
              </Editor>
            )}
          </RecordState>
        )}
      </RecordState>
    </>
  );
}
