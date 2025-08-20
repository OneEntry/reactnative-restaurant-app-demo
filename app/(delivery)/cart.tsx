import React from 'react';
import {Screen} from '@/components/shared/Screen';
import CartList from '@/components/content/delivery/cart/CartList';
import ProccedToOrderButton from '@/components/content/delivery/cart/ProceedToOrderButton';

type Props = {};

const Cart: React.FC<Props> = ({}) => {
  return (
    <Screen
      className={'gap-10'}
      background
      isFull
      edges={['horizontal', 'header']}>
      <CartList />
    </Screen>
  );
};

export default Cart;
