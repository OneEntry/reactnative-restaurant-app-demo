import React, {useEffect} from 'react';
import {Screen} from '@/components/shared/Screen';
import SelectTimeForOrder from '@/components/content/delivery/create_order/SelectTimeForOrder';
import {useGetFormByMarkerQuery} from '@/api';
import SelectPaymentMethod from '@/components/shared/SelectPaymentMethod';
import CommentForOrder from '@/components/content/delivery/create_order/CommentForOrder';
import CustomerPhoneForOrder from '@/components/content/delivery/create_order/CustomerPhoneForOrder';
import CreateOrderButton from '@/components/content/delivery/create_order/CreateOrderButton';
import AddressForOrder from '@/components/content/delivery/create_order/AddressForOrder';
import CreateOrderForm from '@/components/content/delivery/create_order/CreateOrderForm';

type Props = {};

const CreateOrder: React.FC<Props> = ({}) => {
  return (
    <Screen
      isFull
      background
      edges={['header', 'horizontal']}>
      <CreateOrderForm />
    </Screen>
  );
};

export default CreateOrder;
