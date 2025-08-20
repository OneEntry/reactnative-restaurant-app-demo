import React, {Profiler} from 'react';
import {Stack} from 'expo-router';
import CustomHeader from '@/components/shared/CustomHeader';
import CustomTabBar from '@/components/shared/CustomTabBar';
import GlobalModalPortal from '@/components/shared/GlobalModalPortal';
import {useAppSelector} from '@/state/hooks';

type Props = {};

const DeliveryLayout: React.FC<Props> = ({}) => {
  const {order_title} = useAppSelector(
    state => state.systemContentReducer.content,
  );
  return (
    <>
      <Stack
        screenOptions={{
          header: props => <CustomHeader {...props} />,
          headerTransparent: true,
        }}>
        <Stack.Screen name={'menu'} key={'menu'} />
        <Stack.Screen
          name="product/[id]"
          options={{
            title: 'Product',
          }}
        />

        <Stack.Screen
          name="cart"
          options={{
            title: 'Cart',
          }}
        />
        <Stack.Screen
          name="checkout"
          options={{
            title: 'Checkout',
          }}
        />
        <Stack.Screen
          name="create_order"
          options={{
            title: order_title,
          }}
        />
      </Stack>
      <CustomTabBar />
      <GlobalModalPortal />
    </>
  );
};

export default DeliveryLayout;
