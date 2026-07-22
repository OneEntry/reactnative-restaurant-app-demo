import React from 'react';
import {Keyboard, Pressable, View} from 'react-native';
import {useAppDispatch, useAppSelector} from '@/state/hooks';
import {Paragraph} from '@/components/shared/Paragraph';
import AppButton from '@/components/shared/AppButton';
import {clearAllFilters} from '@/state/reducers/catalogParamsSlice';
import {useGetPageQuery} from '@/api';
import FilterBadgesBlock from '@/components/content/delivery/FiltersModal/FilterBadgesBlock';
import PriceFilter from '@/components/content/delivery/FiltersModal/PriceFilter';
import PreferencesGroupedFilter from '@/components/content/delivery/FiltersModal/PreferencesGroupedFilter';

const PREFERENCES_FILTER_MARKER = 'preferences_filters';
const PREFERENCES_CONTENT_FILTER = 'dishes';
// Content filter `dishes` targets the product attribute `filter` (dish attribute set).
const PREFERENCES_PRODUCT_ATTR = 'filter';

type Props = {

}

const FiltersModalContent: React.FC<Props> = ({}) => {
  const {clear_all_filters_text} = useAppSelector(state => state.systemContentReducer.content);
  const {data} = useGetPageQuery({pageUrl: 'filters'});
  const dispatch = useAppDispatch();

  const onClearAllFilters = () => {
    dispatch(clearAllFilters());
  }

  return(
    <Pressable onPress={() => Keyboard.dismiss()}>
      <View className={'flex-row justify-between items-center pb-7'}>
        <View className={'absolute w-full items-center justify-center top-0'}>
          <Paragraph size={20} weight={'400'} color={'white'}>Filters</Paragraph>
        </View>
        <View />
        <AppButton onPress={onClearAllFilters} type={'sm'} className={'px-5'} isInline={true}>{clear_all_filters_text}</AppButton>
      </View>

      <View className={'gap-5'}>
        {data?.attributeValues && Object.entries(data.attributeValues)
          .sort(([, a], [, b]) => ((a as {position?: number})?.position ?? 0) - ((b as {position?: number})?.position ?? 0))
          .map(([key, value]) => {
          if (key === 'price_filters') {
            return (
              <PriceFilter title={(value?.value as string | undefined) ?? ''} key={key} />
            )
          }

          if (key === PREFERENCES_FILTER_MARKER) {
            const raw = value?.value as {block_title?: string} | undefined;
            return (
              <PreferencesGroupedFilter
                key={key}
                marker={key}
                contentFilterMarker={PREFERENCES_CONTENT_FILTER}
                blockTitle={raw?.block_title ?? ''}
                attributeMarker={PREFERENCES_PRODUCT_ATTR}
              />
            );
          }

          return (
            <FilterBadgesBlock marker={key} key={key} block={value} />
          )
        })}
      </View>

    </Pressable>
  );
};

export default FiltersModalContent;
