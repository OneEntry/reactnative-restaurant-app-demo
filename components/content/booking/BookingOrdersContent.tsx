import React, {useEffect} from 'react';
import {useGetUserOrdersQuery} from '@/api';
import useOrderSocket from '@/hooks/useOrderSocket';
import {FlatList, View} from 'react-native';
import {Paragraph} from '@/components/shared/Paragraph';
import UserOrderCard from '@/components/content/delivery/OrdersModal/UserOrderCard';

type Props = {

}

const BookingOrdersContent: React.FC<Props> = ({}) => {
  const {data, isLoading, refetch, error} = useGetUserOrdersQuery({
    marker: 'booking_order',
  });
  useOrderSocket({refetch});
  const products = data?.items;

  useEffect(() => {
    if (error) {
    }
  }, [error]);

  return (
    <View className={'gap-3'}>
      <View className={'items-center'}>
        <Paragraph color={'white'} size={20} weight={'500'}>
          Orders
        </Paragraph>
      </View>
      <FlatList
        scrollEnabled={false}
        data={products?.slice().reverse()}
        renderItem={({item}) => <UserOrderCard isBooking order={item} />}
        ListFooterComponent={() => <View style={{height: 80, width: 30}} />}
      />
    </View>
  );
};

export default BookingOrdersContent;
