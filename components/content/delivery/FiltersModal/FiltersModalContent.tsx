import React from 'react';
import {Keyboard, Pressable, TouchableOpacity, View} from 'react-native';
import {useAppDispatch, useAppSelector} from '@/state/hooks';
import {Paragraph} from '@/components/shared/Paragraph';
import AppButton from '@/components/shared/AppButton';
import {clearAllFilters} from '@/state/reducers/catalogParamsSlice';
import {useGetPageQuery, useGetProductsByPageUrlQuery} from '@/api';
import FilterBadgesBlock from '@/components/content/delivery/FiltersModal/FilterBadgesBlock';
import PriceFilter from '@/components/content/delivery/FiltersModal/PriceFilter';
import {hideModal} from '@/components/shared/GlobalModalPortal';

type Props = {

}

const FiltersModalContent: React.FC<Props> = ({}) => {
  const {clear_all_filters_text, order_waiting_time, preferences_text, apply_text} = useAppSelector(state => state.systemContentReducer.content);
  const {data} = useGetPageQuery({pageUrl: 'filters'});
  const dispatch = useAppDispatch();

  const onClearAllFilters = () => {
    dispatch(clearAllFilters());
  }

  return(
    <Pressable onPress={() => Keyboard.dismiss()}>
      <View className={'flex-row justify-between items-center pb-7'}>
        <TouchableOpacity onPress={onClearAllFilters} className={'gap-1'}>
          <Paragraph size={16} weight={'400'} color={'white'}>{clear_all_filters_text}</Paragraph>
          <View className={'h-[2px] bg-mid w-full'} />
        </TouchableOpacity>
        <View className={'absolute w-full items-center justify-center top-0'}>
          <Paragraph size={20} weight={'400'} color={'white'}>Filters</Paragraph>
        </View>
        <AppButton onPress={() => hideModal()} type={'sm'} className={'px-5'} isInline={true}>{apply_text}</AppButton>
      </View>

      <View className={'gap-5'}>
        {data?.attributeValues && Object.entries(data.attributeValues)?.map(([key, value], index) => {
          if (key === 'price_filters') {
            return (
              <PriceFilter title={value?.value} key={key} />
            )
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
