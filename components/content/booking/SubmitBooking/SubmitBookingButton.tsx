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
      return;
    }

    const {paymentUrl, id: sessionId} = await api.Payments.createSession(
      id,
      'session',
    );

    if (paymentUrl) {
      router.replace({
        pathname: '/stripe_payment',
        params: {
          paymentUrl,
          id: sessionId,
          isBooking: true,
        },
      });
    }
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    try {
      // Send the order data to the OneEntry API
      const result = await api.Orders.createOrder('booking_order', {
        formData: JSON.parse(params.formData as string) as IOrdersFormData[],
        formIdentifier: 'booking_order',
        paymentAccountIdentifier: paymentMethod,
        products: [
          {
            quantity: 1,
            productId: 34,
          },
        ],
      });

      if (isError(result)) {
        throw new Error(result?.message);
      }

      if (result?.paymentAccountIdentifier === 'stripe') {
        await createSession(result.id);
        setIsLoading(false);
      }
    } catch (e: any) {
      Alert.alert(e?.message?.toString());
      console.error(e);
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
