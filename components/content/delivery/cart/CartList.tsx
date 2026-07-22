import React, {useEffect} from 'react';
import {FlatList, View} from 'react-native';
import {useAppSelector} from '@/state/hooks';
import CartItem from '@/components/content/delivery/cart/CartItem';
import {useLazyGetProductsByIdsQuery} from '@/api';
import ProccedToOrderButton from '@/components/content/delivery/cart/ProceedToOrderButton';
import {Paragraph} from '@/components/shared/Paragraph';
import FlexLoader from '@/components/shared/FlexLoader';

type Props = {};

const CartList: React.FC<Props> = ({}) => {
  const cart = useAppSelector(state => state.userStateReducer.cart);
  const empty_cart_text = useAppSelector(
    state => state.systemContentReducer.content?.empty_cart_text,
  );
  const [fetchProducts, {data, isLoading, reset}] = useLazyGetProductsByIdsQuery();

  useEffect(() => {
    if (cart?.length) {
      fetchProducts({ids: cart.map(i => i.id) || []});
    } else {
      reset();
    }
  }, [cart]);

  if (!cart?.length) {
    return (
      <View className={'flex-1 items-center justify-center py-16'}>
        <Paragraph size={20} color={'light'}>
          {empty_cart_text || 'Your cart is empty'}
        </Paragraph>
      </View>
    );
  }

  if (isLoading || !data) {
    return <FlexLoader />;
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
