import React, {use, useEffect} from 'react';
import {Screen} from '@/components/shared/Screen';
import CheckoutProductsList from '@/components/content/delivery/checkout/CheckoutProductsList';
import CartSummary from '@/components/content/delivery/checkout/CartSummary';
import ProceedToOrderButton from '@/components/content/delivery/cart/ProceedToOrderButton';

type Props = {};

const Checkout: React.FC<Props> = ({}) => {
  return (
    <Screen
      className={'gap-5'}
      background
      isFull
      edges={['header', 'horizontal']}>
      <CheckoutProductsList />
      <CartSummary />
      <ProceedToOrderButton navigateTo={'/(delivery)/create_order'} />
    </Screen>
  );
};

export default Checkout;
