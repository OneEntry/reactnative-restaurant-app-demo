import type {IFilterParams} from 'oneentry/dist/products/productsInterfaces';

type SearchParams =
{
  search?: string;
  filters?: IFilterParams[];
  available?: boolean;
}


const getSearchParams = (searchParams?: SearchParams) => {
  const expandedFilters:
    | Array<IFilterParams>
    | undefined = [];

  // check if product has SKU or this is service product
  const servicesFilter: IFilterParams = {
    attributeMarker: 'sku',
    conditionMarker: 'nin',
    conditionValue: null,
    pageUrl: ['delivery_menu'],
    isNested: true,
  };

  if (searchParams?.search) {
    servicesFilter.title = searchParams?.search;
  } else {
    delete servicesFilter.title;
  }

  expandedFilters.push(servicesFilter);

  if (searchParams?.available) {
    // @ts-ignore
    expandedFilters.push({statusMarker: 'in_stock'});
  }

  if (searchParams?.filters?.length) {
    return expandedFilters?.concat(searchParams?.filters);
  } else {
    return expandedFilters;
  }
};

export default getSearchParams;
