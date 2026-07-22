import React from 'react';
import {TextInput, View} from 'react-native';
import {Paragraph} from '@/components/shared/Paragraph';
import {useAppDispatch, useAppSelector} from '@/state/hooks';
import {addFilter, removeFilter} from '@/state/reducers/catalogParamsSlice';
import {Colors} from '@/constants/Colors';

type Props = {
  title: string;
}

const PriceFilter: React.FC<Props> = ({title}) => {
  const {filters, priceMin, priceMax} = useAppSelector(state => state.catalogParamsReducer);
  const {to_text, from} = useAppSelector(state => state.systemContentReducer.content);
  const dispatch = useAppDispatch();

  const onChangeFrom = (value: string) => {
    const onlyNumbers = value.replace(/[^0-9]/g, '');

    if (onlyNumbers) {
      dispatch(addFilter({filter: {
          attributeMarker: 'price',
          conditionMarker: 'mth',
          conditionValue: Number(onlyNumbers),
          pageUrls: ['menu'],
          isNested: true,
        }, category: 'price_from_filter'}));
    } else {
      dispatch(removeFilter('price_from_filter'));
    }
  }
  const onChangeTo = (value: string) => {
    const onlyNumbers = value.replace(/[^0-9]/g, '');
    if (onlyNumbers) {
      dispatch(addFilter({filter: {
          attributeMarker: 'price',
          conditionMarker: 'lth',
          conditionValue: Number(onlyNumbers),
          pageUrls: ['menu'],
          isNested: true,
        }, category: 'price_to_filter'}));
    } else {
      dispatch(removeFilter('price_to_filter'));
    }
  }
  return(
    <View className={'gap-3'}>
      <Paragraph size={16} weight={'500'} color={'primary'}>{title}</Paragraph>
      <View className={'flex-row'}>
        <View className={'flex-1'}>
          <View className={'border-sm border-white gap-2 w-[108px] flex-row px-3 py-2 rounded-xs'}>
            <Paragraph size={16} weight={'400'} color={'white'}>{from}</Paragraph>
            <TextInput placeholder={priceMin.toString()} placeholderTextColor={Colors.mid} keyboardType={'numeric'} onChangeText={onChangeFrom} value={filters?.price_from_filter?.conditionValue?.toString()} className={'flex-1 text-[16px] text-white'} />
          </View>
        </View>

        <View className={'flex-1'}>
          <View className={'border-sm border-white gap-2 w-[108px] flex-row px-3 py-2 rounded-xs'}>
            <Paragraph size={16} weight={'400'} color={'white'}>{to_text}</Paragraph>
            <TextInput placeholder={priceMax.toString()} placeholderTextColor={Colors.mid} keyboardType={'numeric'} onChangeText={onChangeTo} value={filters?.price_to_filter?.conditionValue?.toString()} className={'flex-1 text-[16px] text-white'} />
          </View>
        </View>
      </View>
    </View>
  );
};

export default PriceFilter;
