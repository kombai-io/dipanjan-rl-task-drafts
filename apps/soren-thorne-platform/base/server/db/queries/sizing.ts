import { z } from 'zod';
import { brands } from '@st/shared/labels';
import { catalogSlug } from '@st/shared/contracts/catalog';
import { labelChart, sizingQuery, type SizingPage } from '@st/shared/contracts/sizing';
import charts from '../seed/size-guides.json';
const published = z.array(labelChart).parse(charts);
const labels = brands.map(({ name }) => ({ id: catalogSlug(name), name }));
export function sizeGuides(input: unknown): SizingPage {
  const query = sizingQuery.parse(input);
  return { labels, chart: published.find((item) => item.brand === query.brand) ?? null };
}
