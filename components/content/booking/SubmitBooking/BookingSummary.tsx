import React from 'react';
import {IProductsEntity} from 'oneentry/dist/products/productsInterfaces';
import {View} from 'react-native';
import {Paragraph} from '@/components/shared/Paragraph';
import {useAppSelector} from '@/state/hooks';
import Price from '@/components/shared/Price';
import {getStringAttr} from '@/utils/attrs';

type Props = {
  booking?: IProductsEntity;
}

const BookingSummary: React.FC<Props> = ({booking}) => {
  const {booking_summary_text} = useAppSelector(state => state.systemContentReducer.content);
  return(
    <View className={'rounded-md border-primary border-sm p-5 gap-5'}>
      <Paragraph color={'primary'} size={16} weight={'500'}>{booking_summary_text}</Paragraph>
      <View className={'justify-between flex-row items-center'}>
        <Paragraph color={'white'} size={16} weight={'500'}>Deposit</Paragraph>
        <Price price={booking?.price || 0} currency={getStringAttr(booking, 'currency')} size={16} weight={'500'} color={'white'} />
      </View>
    </View>
  );
};

export default BookingSummary;
