import React, {useEffect} from 'react';
import {FlatList} from 'react-native';
import {useAppSelector} from '@/state/hooks';
import CartItem from '@/components/content/delivery/cart/CartItem';
import {useGetProductsByIdsQuery, useLazyGetProductsByIdsQuery} from '@/api';
import ProccedToOrderButton from '@/components/content/delivery/cart/ProceedToOrderButton';

type Props = {};

const CartList: React.FC<Props> = ({}) => {
  const cart = useAppSelector(state => state.userStateReducer.cart);
  const [fetchProducts, {data, isLoading, reset}] = useLazyGetProductsByIdsQuery();

  useEffect(() => {
    if (cart?.length) {
      fetchProducts({ids: cart.map(i => i.id) || []});
    } else {
      reset();
    }
  }, [cart]);

  if (!data || isLoading) {
    return null;
  }

  return (
    <FlatList
      data={data || []}
      contentContainerStyle={{gap: 20}}
      showsVerticalScrollIndicator={false}
      renderItem={({item, index}) => (
        <CartItem product={item} initialCount={cart.find(i => i.id === item.id)?.quantity} />
      )}
      ListFooterComponent={() => <ProccedToOrderButton />}
    />
  );
};

export default CartList;
