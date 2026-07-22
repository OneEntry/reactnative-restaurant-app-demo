import React from 'react';
import {FlatList, View} from 'react-native';
import {Paragraph} from '@/components/shared/Paragraph';
import {useGetUserOrdersQuery} from '@/api';
import UserOrderCard from '@/components/content/delivery/OrdersModal/UserOrderCard';
import useOrderSocket from '@/hooks/useOrderSocket';
import useAuthErrorHandler from '@/hooks/useAuthErrorHandler';

type Props = {};

const OrdersModal: React.FC<Props> = ({}) => {
  const {data, isLoading, refetch, error} = useGetUserOrdersQuery({
    marker: 'delivery_order',
  });
  useOrderSocket({refetch});
  useAuthErrorHandler(error);
  const products = data?.items;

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
        renderItem={({item}) => <UserOrderCard order={item} />}
        ListFooterComponent={() => <View style={{height: 80, width: 30}} />}
      />
    </View>
  );
};

export default OrdersModal;
