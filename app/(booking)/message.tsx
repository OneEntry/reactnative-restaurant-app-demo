import React, {useEffect, useState} from 'react';
import {Screen} from '@/components/shared/Screen';
import {useLocalSearchParams} from 'expo-router';
import {
  useLazyGetOrderByIDQuery,
  useLazyGetPaymentSessionByIdQuery,
} from '@/api';
import {clearCart} from '@/state/reducers/userStateSlice';
import {clearOrder} from '@/state/reducers/orderSlice';
import {View} from 'react-native';
import {Paragraph} from '@/components/shared/Paragraph';
import {ISessionEntity} from 'oneentry/dist/payments/paymentsInterfaces';
import {useAuth} from '@/state/contexts/AuthContext';

type Props = {};

const Message: React.FC<Props> = ({}) => {
  const params = useLocalSearchParams();
  const [getPaymentStatus] = useLazyGetPaymentSessionByIdQuery();
  const [getOrder, {data}] = useLazyGetOrderByIDQuery();
  const [payment, setPayment] = useState<ISessionEntity | undefined>();

  const {user} = useAuth();

  useEffect(() => {
    (async () => {
      if (!params.paymentId) return;

      const res = await getPaymentStatus(
        {id: parseInt(params.paymentId as string)},
        false,
      ).unwrap();
      if (res) {
        // @ts-ignore
        getOrder({marker: 'booking_order', id: res?.orderId});
      }
    })();
  }, [user]);

  return (
    <Screen
      className={'gap-6'}
      isFull
      background
      edges={['header', 'horizontal']}>
      <View className={'rounded-md bg-muted w-full p-4'}>
        {params?.error && (
          <View>
            <Paragraph size={30} color={'primary'}>
              Something went wrong
            </Paragraph>
            <Paragraph size={30} color={'light'}>
              {params.error}
            </Paragraph>
          </View>
        )}
        {data && !params?.error  && (
          <View className={'gap-4'}>
            <Paragraph className={'text-center'} size={20} color={'primary'}>
              № {data?.id}
            </Paragraph>
            <View className={'w-full gap-5'}>
              {data?.products?.map((product, index) => (
                <View
                  className={'flex-row items-center justify-between'}
                  key={index}>
                  <Paragraph className={'flex-1'} size={16} color={'light'}>
                    {product?.title}
                  </Paragraph>
                  <View className={'p-2 border-white rounded-xs border-sm'}>
                    <Paragraph size={16} color={'primary'}>
                      x{product.quantity}
                    </Paragraph>
                  </View>
                </View>
              ))}
            </View>
            <View className={'w-1/2 self-center bg-primary h-[1px]'} />
            <View className={'items-center gap-2'}>
              <Paragraph size={30} color={'primary'}>
                Order confirmed
              </Paragraph>
              <Paragraph size={20} color={'white'}>
                You order has been confirmed
              </Paragraph>
              <Paragraph size={24} color={'primary'}>
                See you soon!
              </Paragraph>
            </View>
          </View>
        )}
      </View>
    </Screen>
  );
};

export default Message;
