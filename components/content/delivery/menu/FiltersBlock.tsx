import React, {useEffect} from 'react';
import BadgeList, {BadgeListData} from '@/components/shared/BadgeList';
import {ImageBackground, TouchableOpacity, View} from 'react-native';
import Search from '@/components/content/delivery/menu/Search';
import CustomImage from '@/components/shared/CustomImage';
import {showModal} from '@/components/shared/GlobalModalPortal';
import {useGetNestedPagesQuery} from '@/api';
import {IFilterParams} from 'oneentry/dist/products/productsInterfaces';
import {useAppDispatch, useAppSelector} from '@/state/hooks';
import {addFilter, removeFilter} from '@/state/reducers/catalogParamsSlice';
import FiltersModalContent from '@/components/content/delivery/FiltersModal/FiltersModalContent';

type Props = {};

const FiltersBlock: React.FC<Props> = ({}) => {
  // Source of truth for quick chips is the `menu` page tree (soups, main-courses, ...), not the
  // legacy `catalog_badges` block which only exposed Fish/Meat.
  const {data, isLoading} = useGetNestedPagesQuery({url: 'menu'});
  const {filters: catalogFilters} = useAppSelector(state => state.catalogParamsReducer);
  const [filters, setFilters] = React.useState<IFilterParams[]>([]);
  const [active, setActive] = React.useState<number | undefined>();
  const [badges, setBadges] = React.useState<BadgeListData[]>([]);

  const dispatch = useAppDispatch();

  useEffect(() => {
    if (!data?.length) return;
    const sorted = [...data].sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
    const prepareBadges: BadgeListData[] = [];
    const items: IFilterParams[] = sorted.map((page, index) => {
      const title = (page?.localizeInfos?.title as string | undefined) ?? page?.pageUrl ?? '';
      prepareBadges.push({title, value: index});
      return {
        attributeMarker: 'price',
        conditionMarker: 'exs',
        conditionValue: null,
        pageUrls: [page?.pageUrl].filter(Boolean) as string[],
        isNested: false,
      } as unknown as IFilterParams;
    });
    setFilters(items);
    setBadges(prepareBadges);
  }, [data]);

  const onFiltersOpen = () => {
    showModal(<FiltersModalContent />);
  };

  useEffect(() => {
      const activeFromRedux = catalogFilters['catalog_main']; // если только 1 активен
      if (!activeFromRedux) {
        setActive(undefined);
        return;
      };

      const activeUrl = activeFromRedux?.pageUrls?.[0];
      const index = filters.findIndex(
        f => activeUrl != null && f?.pageUrls?.[0] === activeUrl,
      );

      if (index !== -1) {
        setActive(index);
      } else {
        setActive(undefined);
      }
  }, [catalogFilters]);

  const onSelectBadge = (item: BadgeListData, index: number) => {
    dispatch(addFilter({filter: filters[index], category: 'catalog_main'}));
  }

  const onDeselectBadge = (item: BadgeListData, index: number) => {
    dispatch(removeFilter('catalog_main'));
  }

  return (
    <View className={'gap-5'}>
      <View
        className={'flex-row w-full items-center justify-center gap-[30px]'}>
        <Search />
        <TouchableOpacity onPress={onFiltersOpen}>
          <CustomImage
            width={20}
            height={20}
            source={require('../../../../assets/icons/filter.svg')}
          />
        </TouchableOpacity>
      </View>
      {isLoading && <View className={'h-[31px] animate-pulse'} />}
      <BadgeList active={active} setActive={setActive} onSelectItem={onSelectBadge} onDeselectItem={onDeselectBadge} data={badges} />
    </View>
  );
};

export default FiltersBlock;
