import React, {useEffect} from 'react';
import BadgeList, {BadgeListData} from '@/components/shared/BadgeList';
import {ImageBackground, TouchableOpacity, View} from 'react-native';
import Search from '@/components/content/delivery/menu/Search';
import CustomImage from '@/components/shared/CustomImage';
import {showModal} from '@/components/shared/GlobalModalPortal';
import {useGetBlockByMarkerQuery} from '@/api';
import {IFilterParams} from 'oneentry/dist/products/productsInterfaces';
import {useAppDispatch, useAppSelector} from '@/state/hooks';
import {addFilter, removeFilter} from '@/state/reducers/catalogParamsSlice';
import FiltersModalContent from '@/components/content/delivery/FiltersModal/FiltersModalContent';

type Props = {};

const FiltersBlock: React.FC<Props> = ({}) => {
  const {data, isLoading} = useGetBlockByMarkerQuery({marker: 'catalog_badges'});
  const {filters: catalogFilters} = useAppSelector(state => state.catalogParamsReducer);
  const [filters, setFilters] = React.useState<IFilterParams[]>([]);
  const [active, setActive] = React.useState<number | undefined>();
  const [badges, setBadges] = React.useState<BadgeListData[]>([]);

  const dispatch = useAppDispatch();

  useEffect(() => {
    const json = data?.attributeValues?.json;
    if (json) {
      const prepareBadges: BadgeListData[] = [];

      const items: IFilterParams[] = Object.entries(json.value).map(([key, value], index: number) => {
        prepareBadges.push({
          title: key,
          value: index,
        })
        return value as IFilterParams;
      });

      setFilters(items);
      setBadges(prepareBadges);
    }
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

      const index = filters.findIndex(
        f => f?.conditionValue === activeFromRedux?.conditionValue,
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
