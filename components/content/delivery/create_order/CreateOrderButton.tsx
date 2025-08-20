import React, {useState} from 'react';
import {Alert, View} from 'react-native';
import AppButton from '@/components/shared/AppButton';
import {useAppDispatch, useAppSelector} from '@/state/hooks';
import {clearCart} from '@/state/reducers/userStateSlice';
import {clearOrder} from '@/state/reducers/orderSlice';
import dayjs from 'dayjs';
import {api} from '@/api/api';
import {IOrdersFormData} from 'oneentry/dist/orders/ordersInterfaces';
import {IError} from 'oneentry/dist/base/utils';
import {router} from 'expo-router';
import {useAuth} from '@/state/contexts/AuthContext';

type Props = {};

const CreateOrderButton: React.FC<Props> = ({}) => {

  const {user} = useAuth();
  const [isLoading, setIsLoading] = useState(false);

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
        pathname: '/(delivery)/stripe_payment',
        params: {
          paymentUrl,
          id: sessionId,
        },
      });
    }
  };

  const onConfirmOrder = async () => {
    setIsLoading(true);

    try {
      const formData: IOrdersFormData[] = [];

      Object.entries(order).map(([key, value]) => {
        if (key === 'paymentMethod' || key === 'currency') {
          return;
        }
        if (key ==='timeISO') {
          if (!value) {
            return;
          }
          formData.push({
            marker: 'delivery_time',
            value: [
              [
                dayjs(value).toISOString(),
                dayjs(value).add(15, 'minutes').toISOString(),
              ],
            ],
            type: 'timeInterval',
          });

          return;
        }

        if (key === 'phone') {
          formData.push({
            marker: 'contact_phone',
            value: value || user?.formData?.find(item => item.marker === 'phone')?.value,
            type: 'string',
          });
          return;
        }
        else {
          if (!value) {
            return;
          }
          formData.push({
            marker: key,
            value,
            type: 'string',
          });
        }
      });

      // Send the order data to the OneEntry API
      const result = await api.Orders.createOrder('delivery_order', {
        formData: formData,
        formIdentifier: 'delivery_order',
        paymentAccountIdentifier: order.paymentMethod,
        products: cart.map(item => ({
          productId: item.id,
          quantity: item.quantity,
        })),
      });

      if ((result as IError).statusCode >= 400) {
        throw new Error((result as IError).message);
      }

      if (result?.paymentAccountIdentifier === 'stripe') {
        await createSession(result.id);
      } else {
        dispatch(clearCart());
        dispatch(clearOrder());
      }
    } catch (e: any) {
      console.error(e);
      Alert.alert('Error confirming order', e.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View>
      <AppButton
        isLoading={isLoading}
        className={'mt-1'}
        disabled={!order?.currency || !order?.paymentMethod || !order?.delivery_address}
        title={apply_text}
        onPress={onConfirmOrder}
      />
    </View>
  );
};

export default CreateOrderButton;
