import React, {useEffect, useMemo} from 'react';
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

  // `/products/ids` returns products sorted by id, not in the requested order — pair by id.
  const byId = useMemo(() => new Map((data ?? []).map(p => [p.id, p])), [data]);

  useEffect(() => {
    if (data?.[0]) {
      const cartTotal = cart.reduce(
        (acc, item) => acc + (byId.get(item.id)?.price || 0) * item.quantity,
        0,
      );
      dispatch(setCartTotal(cartTotal));
      dispatch(setCurrency((data[0]?.attributeValues?.currency?.value as string | undefined) ?? ''));
    }
  }, [data, byId, cart]);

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
        keyExtractor={item => String(item.id)}
        renderItem={({item}) => (
          <CheckoutProductCard
            product={byId.get(item.id)}
            initialCount={item.quantity}
          />
        )}
        ListFooterComponent={() => <View style={{height: 40, width: 30}} />}
      />
    </View>
  );
};

export default CheckoutProductsList;
