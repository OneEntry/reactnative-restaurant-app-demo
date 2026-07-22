import React, {useEffect} from 'react';
import {useAppDispatch, useAppSelector} from '@/state/hooks';
import {useGetProductsByIdsQuery} from '@/api';
import {FlatList, View} from 'react-native';
import CheckoutProductCard from '@/components/content/delivery/checkout/CheckoutProductCard';
import {setCurrency} from '@/state/reducers/orderSlice';
import {setCartTotal} from '@/state/reducers/userStateSlice';
import {Redirect} from 'expo-router';

type Props = {};

const CheckoutProductsList: React.FC<Props> = ({}) => {
  const cart = useAppSelector(state => state.userStateReducer.cart);
  const dispatch = useAppDispatch();
  const {data, isLoading} = useGetProductsByIdsQuery({
    ids: cart.map(i => i.id),
  });

  useEffect(() => {
    if (data?.[0]) {
      const cartTotal = data.reduce(
        (acc, item, index) => acc + (item?.price || 0) * cart[index]?.quantity,
        0,
      );
      dispatch(setCartTotal(cartTotal));
      dispatch(setCurrency((data[0]?.attributeValues?.currency?.value as string | undefined) ?? ''));
    }
  }, [data]);

  if (!cart?.length) {
    return <Redirect href={'/(delivery)/menu'} />
  }

  if (!data) {
    return null;
  }
  return (
    <View className={'h-[270px]'}>
      <FlatList
        data={cart}
        contentContainerStyle={{gap: 20}}
        renderItem={({item, index}) => (
          <CheckoutProductCard
            product={data[index]}
            initialCount={item.quantity}
          />
        )}
        ListFooterComponent={() => <View style={{height: 40, width: 30}} />}
      />
    </View>
  );
};

export default CheckoutProductsList;
