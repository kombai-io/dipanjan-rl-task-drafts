import { Photograph } from '@st/ui';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Accordion, Icon, Price, Rail } from '@st/ui';
import { colourwayFamily, styledImages } from '@st/shared/catalog-style';
import { catalogSlug } from '@st/shared/contracts/catalog';
import type { Product } from '@st/shared/contracts/catalog';
import type { Stock } from '@st/shared/types';
import { storeText } from '@st/shared/naming';
import { addToCart } from '../../shop/cart.ts';
import { now, pickupWindow, shopOn, useStock, useStoreId } from '../../shop/index.ts';
import { Card } from '../catalog/Card.tsx';
import { categoryGroups, localProducts } from '../catalog/listing.ts';
import { useCatalog, useProduct } from '../catalog/query.ts';
import { AlertForm } from './AlertForm.tsx';
import { translateSchedule } from '../public/schedule.ts';
import { PageMeta } from '../../layout/PageMeta.tsx';
import { usePublicBrand } from '../public/editorial-query.ts';
import { SizeGuide } from './size-guide.tsx';
import { Dialog, Retry, Skeleton } from '../feedback.tsx';
import { useFitHint } from '../fit/hint.ts';
import { useWishlist } from './wishlist.ts';
import './product.css';

const historyKey = 'st-recently-viewed';
let recent: string[] = [];

function remember(slug: string) {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(historyKey) ?? '[]');
    if (Array.isArray(value))
      recent = value.filter((entry): entry is string => typeof entry === 'string');
  } catch {
    /* private mode */
  }
  const previous = recent.filter((entry) => entry !== slug);
  recent = [slug, ...new Set(previous)].slice(0, 10);
  try {
    localStorage.setItem(historyKey, JSON.stringify(recent));
  } catch {
    /* private mode */
  }
  return previous;
}

function Gallery({ product }: { product: Product }) {
  const { t, i18n } = useTranslation(['product', 'catalog']);
  const [frame, setFrame] = useState(0);
  const [zoom, setZoom] = useState(false);
  const gallery = [
    {
      src: product.image,
      alt: t('catalog:image', {
        name: product.name,
        color: product.color.toLowerCase(),
        brand: product.brand,
      }),
    },
  ];
  const inherited = styledImages[product.slug];
  const es = i18n.resolvedLanguage === 'es';
  if (product.gallery)
    gallery.push(
      ...product.gallery.map((image) => ({
        src: image.src,
        alt: es ? image.spanishAlt : image.alt,
      })),
    );
  else if (inherited) gallery.push({ src: inherited.src, alt: t(inherited.key) });
  const selected = Math.min(frame, gallery.length - 1);
  function step(offset: number) {
    setFrame((selected + offset + gallery.length) % gallery.length);
  }
  function keyStep(event: React.KeyboardEvent<HTMLElement>) {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      event.stopPropagation();
      step(event.key === 'ArrowLeft' ? -1 : 1);
    }
  }
  return (
    <div className={'gal' + (gallery.length > 1 ? ' gal-multi' : '')} onKeyDown={keyStep}>
      {gallery.length > 1 && (
        <div className="gal-thumbs" role="group" aria-label={t('images')}>
          {gallery.map((picture, index) => (
            <button
              key={picture.src}
              type="button"
              aria-pressed={index === selected}
              aria-label={t('imageNumber', { number: index + 1 })}
              onClick={() => setFrame(index)}
            >
              <Photograph src={picture.src} alt="" width="180" height="240" />
            </button>
          ))}
        </div>
      )}
      <div className="gal-main">
        {gallery.map((picture, index) => (
          <figure
            key={picture.src}
            className={'gal-frame' + (index === selected ? ' is-on' : '')}
            aria-hidden={index !== selected}
          >
            <button
              type="button"
              className="gallery-zoom"
              aria-label={t('zoom')}
              tabIndex={index === selected ? 0 : -1}
              onClick={() => setZoom(true)}
            >
              <Photograph
                src={picture.src}
                alt={picture.alt}
                width="1350"
                height="1800"
                loading={index === 0 ? 'eager' : 'lazy'}
                fetchPriority={index === 0 ? 'high' : 'auto'}
              />
            </button>
          </figure>
        ))}
        {product.isNew && <span className="tag-new gal-tag">{t('catalog:new')}</span>}
      </div>
      <Dialog
        open={zoom}
        title={t('imageNumber', { number: selected + 1 })}
        close={() => setZoom(false)}
      >
        <div className="gallery-enlarged" onKeyDown={keyStep}>
          <Photograph
            src={gallery[selected].src}
            alt={gallery[selected].alt}
            width="1350"
            height="1800"
          />
          {gallery.length > 1 && (
            <div className="gallery-actions">
              <button type="button" className="btn-outline" onClick={() => step(-1)}>
                {t('catalog:previous')}
              </button>
              <button type="button" className="btn-outline" onClick={() => step(1)}>
                {t('catalog:next')}
              </button>
            </div>
          )}
        </div>
      </Dialog>
    </div>
  );
}

function ProductRail({
  heading,
  products,
  stock,
  shop,
  pending,
  empty,
}: {
  heading: string;
  products: Product[];
  stock: Stock;
  shop: string;
  pending?: boolean;
  empty?: string;
}) {
  const { t } = useTranslation('catalog');
  const rows = localProducts(products, stock, shop).slice(0, 8);
  if (pending)
    return (
      <div className="also wrap">
        <h2 className="h-section">{heading}</h2>
        <Skeleton kind="grid" count={4} />
      </div>
    );
  if (!rows.length)
    return empty ? (
      <div className="also wrap">
        <h2 className="h-section">{heading}</h2>
        <p>
          {empty}{' '}
          <a className="link-under" href="/shop">
            {t('arrivals')}
          </a>
        </p>
      </div>
    ) : null;
  return (
    <div className="also">
      <Rail heading={heading} previous={t('previous')} next={t('next')}>
        {rows.map(({ product, levels }) => (
          <Card key={product.slug} product={product} quantities={levels} />
        ))}
      </Rail>
    </div>
  );
}

function Details({ product }: { product: Product }) {
  const { t, i18n } = useTranslation(['product', 'catalog']);
  const shopId = useStoreId();
  const stock = useStock();
  const catalog = useCatalog();
  const brand = usePublicBrand(catalogSlug(product.brand));
  const available = stock.data?.[product.slug]?.[shopId] ?? {};
  const at = now();
  const shop = shopOn(shopId, at);
  const labels = storeText(shop);
  const es = i18n.resolvedLanguage === 'es';
  const language = es ? 'es-US' : 'en-US';
  const shopAt = es
    ? t('catalog:shopAt', { name: shop.name, address: shop.shortAddress })
    : labels.shopAt;
  const oneSize = product.sizes.length === 1;
  const [size, selectSize] = useState(oneSize ? product.sizes[0] : '');
  const [sizeGuide, showGuide] = useState(false);
  const [addFeedback, setAddFeedback] = useState('');
  const [signIn, showSignIn] = useState(false);
  const [removeSaved, showRemoveSaved] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState('');
  const [viewed, setViewed] = useState<string[]>([]);
  const fit = useFitHint(product.brand);
  const wishlist = useWishlist(product.slug, size || undefined);
  useEffect(() => {
    setViewed(remember(product.slug));
  }, [product.slug]);

  const ready = pickupWindow(shopId, at).ready;
  const midnight = (day: Date) =>
    new Date(day.getFullYear(), day.getMonth(), day.getDate()).getTime();
  const days = Math.round((midnight(ready) - midnight(at)) / 86_400_000);
  const day =
    days === 0
      ? t('today')
      : days === 1
        ? t('tomorrow')
        : ready.toLocaleDateString(language, { weekday: 'long' });
  const mins = ready.getMinutes();
  const time = es
    ? new Intl.DateTimeFormat(language, { hour: 'numeric', minute: '2-digit' }).format(ready)
    : (ready.getHours() % 12 || 12) +
      (mins ? ':' + String(mins).padStart(2, '0') : '') +
      (ready.getHours() < 12 ? 'am' : 'pm');
  const when = t('when', { day, time });
  const qty = available[size] ?? 0;
  const sold = stock.isSuccess && Boolean(size) && qty <= 0;
  const category =
    Object.keys(categoryGroups).find((group) => categoryGroups[group].includes(product.category)) ??
    product.category;
  const brandUrl = '/shop?' + new URLSearchParams({ brand: product.brand });
  const siblingProducts = (catalog.data ?? []).filter((piece) => piece.slug !== product.slug);
  const sameCategory = siblingProducts.filter((piece) => piece.category === product.category);
  const otherCategory = siblingProducts.filter((piece) => piece.category !== product.category);
  const coordinates = [
    ...otherCategory.filter((piece) => piece.brand === product.brand),
    ...otherCategory.filter((piece) => piece.brand !== product.brand && piece.isNew),
  ];
  const related = [...sameCategory, ...otherCategory];
  const recentlyViewed = viewed.flatMap((slug) => {
    const piece = siblingProducts.find((entry) => entry.slug === slug);
    return piece ? [piece] : [];
  });
  const colourways = siblingProducts.filter(
    (piece) => colourwayFamily(piece.slug) === colourwayFamily(product.slug),
  );
  const sentence = (text: string) => (es ? text.replaceAll('..', '.') : text);
  const readyLabel = es
    ? t(shop.pickupRules.readyNextOpenDay ? 'nextDay' : 'readyHours', {
        count: shop.pickupRules.readyAfterHours,
      })
    : labels.ready;
  const pickupPolicy = es
    ? t(shop.pickupRules.readyNextOpenDay ? 'nextPolicy' : 'samePolicy', {
        count: shop.pickupRules.readyAfterHours,
        cutoff: shop.pickupRules.sameDayCutoff,
      })
    : labels.pickup;
  const availability = stock.isPending
    ? t('catalog:loading')
    : stock.isError
      ? t('stockFailed', { phone: shop.phone })
      : addFeedback
        ? t(addFeedback)
        : sold
          ? oneSize
            ? t('catalog:sold')
            : t('out', { size })
          : !size
            ? t('choose')
            : oneSize
              ? t('oneSizeCount', { count: qty, when })
              : qty === 1
                ? t('last', { size, when })
                : t('count', { count: qty, size, when });

  function add() {
    if (!size) {
      setAddFeedback('chooseFirst');
      return;
    }
    if (sold || !stock.isSuccess) return;
    const { slug, name, brand, color, price, image } = product;
    setAddFeedback('');
    if (!addToCart({ slug, name, brand, color, price, image, size, storeId: shopId }, qty))
      setAddFeedback('cartLimit');
  }

  async function save() {
    try {
      setSaveFeedback((await wishlist.toggle()) ? 'saved' : 'removed');
      showRemoveSaved(false);
    } catch {
      setSaveFeedback('saveFailed');
    }
  }

  return (
    <>
      <PageMeta
        title={[product.name, product.color, product.brand].join(' · ')}
        description={product.description}
      />
      <nav className="crumbs micro wrap" aria-label={t('catalog:breadcrumb')}>
        <a href="/">Søren &amp; Thorne</a> / <a href="/shop">{t('catalog:women')}</a> /{' '}
        <a href={'/shop?' + new URLSearchParams({ cat: category })}>
          {t('merchandise:categories.' + product.category, { defaultValue: product.category })}
        </a>{' '}
        / <span>{product.name}</span>
      </nav>
      <article className="pdp">
        <Gallery product={product} />
        <div className="buy">
          <div className="buy-inner">
            <a className="buy-brand micro" href={brandUrl}>
              {product.brand}
            </a>
            <h1 className="buy-name">{product.name}</h1>
            <p className="buy-price">
              <Price amount={product.price} />
            </p>
            <p className="buy-color micro">
              <span className="swatch" style={{ background: product.swatch }} />
              {product.color}
            </p>
            {Boolean(colourways.length) && (
              <div className="buy-color micro">
                {t('alsoIn')}
                {colourways.map((piece) => (
                  <a
                    key={piece.slug}
                    href={'/product/' + piece.slug}
                    className="swatch"
                    style={{ background: piece.swatch }}
                    aria-label={piece.color}
                    title={piece.color}
                  />
                ))}
              </div>
            )}
            {fit.data && product.sizes.includes(fit.data.size) && (
              <p className="product-fit-note small" role="status">
                {t('fit:hint', { size: fit.data.size })}
              </p>
            )}
            {!oneSize && (
              <fieldset
                className={'size-picker sizes' + (addFeedback === 'chooseFirst' ? ' need' : '')}
              >
                <legend className="sr">{t('size')}</legend>
                {product.sizes.map((value) => {
                  const count = available[value] ?? 0;
                  const out = stock.isSuccess && count <= 0;
                  const label = out ? 'unavailableSize' : count === 1 ? 'lowSize' : 'sizeLabel';
                  return (
                    <label key={value} data-sold={out} data-size={value} data-stock={count}>
                      <input
                        type="radio"
                        name="size"
                        value={value}
                        checked={size === value}
                        disabled={!stock.isSuccess}
                        aria-label={t(label === 'lowSize' ? 'sizeLabel' : label, { size: value })}
                        aria-describedby={count === 1 ? 'low-size-' + value : undefined}
                        onChange={() => {
                          selectSize(value);
                          setAddFeedback('');
                        }}
                      />
                      <span className={'size' + (out ? ' is-out' : '')}>{value}</span>
                      {count === 1 && (
                        <span id={'low-size-' + value} className="sr">
                          {t('lowSize', { size: value })}
                        </span>
                      )}
                    </label>
                  );
                })}
              </fieldset>
            )}
            <p className="avail mono" aria-live="polite">
              {size && (
                <span
                  className={'dot' + (sold ? ' dot-out' : qty === 1 && !oneSize ? ' dot-last' : '')}
                />
              )}
              {availability}
            </p>
            {stock.isError && (
              <button type="button" className="link-under" onClick={() => void stock.refetch()}>
                {t('shell:retryState')}
              </button>
            )}
            {sold && <AlertForm key={size} slug={product.slug} size={size} />}
            <div className="buy-links micro">
              {!oneSize && (
                <button
                  aria-controls="product-size-guide"
                  aria-expanded={sizeGuide}
                  onClick={() => showGuide(true)}
                >
                  <Icon name="ruler" size={16} /> {t('sizeGuide')}
                </button>
              )}
              {shop.fittingRooms > 0 && (
                <a href="/help#trying-on">
                  <Icon name="hanger" size={16} /> {t('fitting')}
                </a>
              )}
            </div>
            {!oneSize && (
              <SizeGuide
                footwear={product.sizes.some((value) => /^\d+$/.test(value))}
                open={sizeGuide}
                close={() => showGuide(false)}
              />
            )}
            <div className="cta-row">
              <button
                className="btn cta"
                data-add=""
                disabled={!stock.isSuccess || sold}
                onClick={add}
              >
                {sold && oneSize ? t('catalog:sold') : t('add')}
              </button>
              <button
                className="save"
                aria-label={t('save')}
                aria-pressed={wishlist.chosen}
                disabled={wishlist.pending || wishlist.failed}
                onClick={() => {
                  if (!wishlist.signedIn) showSignIn(true);
                  else if (wishlist.chosen) showRemoveSaved(true);
                  else void save();
                }}
              >
                <Icon name="heart" size={22} />
              </button>
            </div>
            <Dialog open={signIn} title={t('wishlistSignIn')} close={() => showSignIn(false)}>
              <p>{t('wishlistSignInNote')}</p>
              <a
                className="btn-outline"
                href={
                  '/account/sign-in?' + new URLSearchParams({ next: '/product/' + product.slug })
                }
              >
                {t('account:login')}
              </a>
            </Dialog>
            <Dialog
              open={removeSaved}
              title={t('account:removeTitle')}
              close={() => {
                if (!wishlist.pending) showRemoveSaved(false);
              }}
            >
              <p>{t('account:removeWishlistIntro')}</p>
              {saveFeedback === 'saveFailed' && (
                <p className="small" role="alert">
                  {t(saveFeedback)}
                </p>
              )}
              <div className="gallery-actions">
                <button
                  type="button"
                  className="btn-outline"
                  disabled={wishlist.pending}
                  onClick={() => showRemoveSaved(false)}
                >
                  {t('account:keepPiece')}
                </button>
                <button
                  type="button"
                  className="btn"
                  disabled={wishlist.pending}
                  onClick={() => void save()}
                >
                  {t('account:remove')}
                </button>
              </div>
            </Dialog>
            {wishlist.failed && <Retry message={t('saveFailed')} run={wishlist.retry} />}
            {saveFeedback && !removeSaved && (
              <p className="small" role={saveFeedback === 'saveFailed' ? 'alert' : 'status'}>
                {t(saveFeedback)}
              </p>
            )}
            <ul className="perks micro">
              <li>{t('pickupOnly')}</li>
              <li>{readyLabel}</li>
              <li>{t('payInShop')}</li>
            </ul>
            <section className="pickup" aria-label={t('location')}>
              <Icon name="store" size={20} />
              <div>
                <p className="pickup-h">{t('collectAt', { name: labels.name })}</p>
                <p className="small">{labels.address}</p>
                <p className="small">{sentence(t('readyAt', { when }))}</p>
                <p className="small muted">
                  {sentence(
                    t('shopHours', {
                      hours: es
                        ? translateSchedule(labels.hours, (word) => t('public:hoursWords.' + word))
                        : labels.hours,
                    }),
                  )}
                </p>
              </div>
            </section>
            <div className="accs">
              <details className="acc" open>
                <summary>
                  {t('details')}
                  <Icon name="chevronDown" size={18} />
                </summary>
                <div className="acc-body">
                  <p>{product.description}</p>
                  <ul>
                    {product.details.map((detail) => (
                      <li key={detail}>{detail}</li>
                    ))}
                  </ul>
                </div>
              </details>
              <Accordion heading={t('materialsCare')}>
                <p>
                  <strong className="micro">{t('composition')}</strong>
                  <br />
                  {product.materials}
                </p>
                <p>
                  <strong className="micro">{t('care')}</strong>
                  <br />
                  {product.care}
                </p>
                <p>
                  <strong className="micro">{t('made')}</strong>
                  <br />
                  {product.origin}
                </p>
              </Accordion>
              <Accordion heading={t('pickupHolds')}>
                <p>{t('pickupDescription', { shopAt, pickup: pickupPolicy })}</p>
                <ul>
                  <li>{t('hold')}</li>
                  <li>{t(shop.payment.includes('Cash') ? 'payment' : 'paymentCard')}</li>
                  <li>{t('alterations')}</li>
                </ul>
              </Accordion>
              <Accordion heading={t('brandAbout', { brand: product.brand })}>
                {brand.isError && (
                  <Retry message={t('brandUnavailable')} run={() => void brand.refetch()} />
                )}
                <p>
                  {(es ? brand.data?.spanishNote : brand.data?.note) ??
                    t('merchandise:brands.' + product.brand, {
                      defaultValue: t('brandIntro', { brand: product.brand }),
                    })}
                </p>
                <p>
                  <a className="link-under" href={brandUrl}>
                    {t('brandAll', { brand: product.brand })}
                  </a>
                </p>
              </Accordion>
            </div>
          </div>
        </div>
      </article>
      {catalog.isError && (
        <div className="wrap">
          <Retry message={t('railsUnavailable')} run={() => void catalog.refetch()} />
        </div>
      )}
      <ProductRail
        heading={t('related')}
        products={related}
        stock={stock.data ?? {}}
        shop={shopId}
      />
      <ProductRail
        heading={t('complete')}
        pending={catalog.isPending || stock.isPending}
        empty={catalog.isSuccess && stock.isSuccess ? t('completeEmpty') : undefined}
        products={coordinates}
        stock={stock.data ?? {}}
        shop={shopId}
      />
      <ProductRail
        heading={t('recent')}
        products={recentlyViewed}
        stock={stock.data ?? {}}
        shop={shopId}
      />
    </>
  );
}

export function ProductPage() {
  const { slug = '' } = useParams();
  const { t } = useTranslation(['product', 'catalog']);
  const product = useProduct(slug);
  if (product.data) return <Details key={product.data.slug} product={product.data} />;
  return (
    <section className="wrap product-state">
      {product.isPending ? (
        <Skeleton kind="product" count={2} />
      ) : product.isError ? (
        <Retry message={t('unavailable')} run={() => void product.refetch()} />
      ) : (
        <>
          <h1 className="h-page">{t('missing')}</h1>
          <a className="link-under" href="/shop">
            {t('catalog:arrivals')}
          </a>
        </>
      )}
    </section>
  );
}
