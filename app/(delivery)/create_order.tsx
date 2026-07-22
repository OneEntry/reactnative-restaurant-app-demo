import React from 'react';
import {Screen} from '@/components/shared/Screen';
import CreateOrderForm from '@/components/content/delivery/create_order/CreateOrderForm';

type Props = {};

const CreateOrder: React.FC<Props> = ({}) => {
  return (
    <Screen isFull background edges={['header', 'horizontal']}>
      <CreateOrderForm />
    </Screen>
  );
};

export default CreateOrder;
