import React, {useState} from 'react';
import AppButton from '@/components/shared/AppButton';
import {api} from '@/api/api';
import {Alert, View} from 'react-native';
import {router, useLocalSearchParams} from 'expo-router';
import {IOrdersFormData} from 'oneentry/dist/orders/ordersInterfaces';
import {useAppSelector} from '@/state/hooks';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {isError} from '@/api/utils/isError';

type Props = {
  paymentMethod: string;
  productId?: number;
};

const SubmitBookingButton: React.FC<Props> = ({paymentMethod, productId}) => {
  const {apply_text} = useAppSelector(
    state => state.systemContentReducer.content,
  );
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const {bottom} = useSafeAreaInsets();
  const params = useLocalSearchParams();

  const createSession = async (id: number) => {
    if (!id) {
      throw new Error('Missing order id');
    }

    const session = await api.Payments.createSession(id, 'session');

    if (isError(session)) {
      throw new Error(session?.message || 'Failed to create payment session');
    }

    if (!session?.paymentUrl) {
      throw new Error('Payment session has no paymentUrl');
    }

    router.replace({
      pathname: '/stripe_payment',
      params: {
        paymentUrl: session.paymentUrl,
        id: session.id,
        isBooking: '1',
      },
    });
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    try {
      if (!productId) {
        throw new Error('Booking product is not configured');
      }
      // Send the order data to the OneEntry API
      const result = await api.Orders.createOrder('booking_order', {
        formData: JSON.parse(params.formData as string) as IOrdersFormData[],
        formIdentifier: 'booking_order',
        paymentAccountIdentifier: paymentMethod,
        products: [
          {
            quantity: 1,
            productId,
          },
        ],
      });

      if (isError(result)) {
        throw new Error(result?.message);
      }

      if (result?.paymentAccountIdentifier === 'stripe') {
        await createSession(result.id);
      } else {
        // Cash / any non-stripe method: booking is already created on the
        // server — take the user straight to the confirmation screen so the
        // button doesn't stay stuck in the loading state.
        router.replace({
          pathname: '/(booking)/message',
          params: {orderId: String(result?.id ?? '')},
        });
      }
    } catch (e: any) {
      Alert.alert(typeof e?.message === 'string' ? e.message : 'Failed to submit booking');
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View
      style={{bottom: bottom + 70}}
      className={'absolute w-screen px-layout'}>
      <AppButton
        isLoading={isLoading}
        title={apply_text}
        disabled={!paymentMethod || !productId}
        onPress={handleSubmit}
      />
    </View>
  );
};

export default SubmitBookingButton;
