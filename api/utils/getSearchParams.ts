import type {IFilterParams} from 'oneentry/dist/products/productsInterfaces';

type SearchParams =
{
  search?: string;
  filters?: IFilterParams[];
  available?: boolean;
}


// Base filter: exclude service-only entries (they don't have a SKU) — mirrors next.js mirror app.
const getSearchParams = (searchParams?: SearchParams) => {
  const expandedFilters: Array<IFilterParams> = [];

  const servicesFilter: IFilterParams = {
    attributeMarker: 'sku',
    conditionMarker: 'neq',
    conditionValue: null,
    title: searchParams?.search || '',
    isNested: false,
  };

  if (searchParams?.available) {
    servicesFilter.statusMarker = 'in_stock';
  }

  expandedFilters.push(servicesFilter);

  if (searchParams?.filters?.length) {
    return expandedFilters.concat(searchParams.filters);
  }
  return expandedFilters;
};

export default getSearchParams;
