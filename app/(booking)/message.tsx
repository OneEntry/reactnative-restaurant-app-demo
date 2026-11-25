import React, {useEffect, useState} from 'react';
import {Screen} from '@/components/shared/Screen';
import {useLocalSearchParams} from 'expo-router';
import {
  useLazyGetOrderByIDQuery,
  useLazyGetPaymentSessionByIdQuery,
} from '@/api';
import {ActivityIndicator, View} from 'react-native';
import {Paragraph} from '@/components/shared/Paragraph';
import {ISessionEntity} from 'oneentry/dist/payments/paymentsInterfaces';
import {useAuth} from '@/state/contexts/AuthContext';
import {Colors} from '@/constants/Colors';

type Props = {};

const Message: React.FC<Props> = ({}) => {
  const params = useLocalSearchParams();
  const [getPaymentStatus] = useLazyGetPaymentSessionByIdQuery();
  const [getOrder, {data, isFetching}] = useLazyGetOrderByIDQuery();
  const [payment, setPayment] = useState<ISessionEntity | undefined>();
  const [fallbackOrderId, setFallbackOrderId] = useState<number | undefined>(
    params.orderId ? parseInt(params.orderId as string) : undefined,
  );

  const {user} = useAuth();

  useEffect(() => {
    (async () => {
      // Cash flow: submit button hands us the order id directly — skip the
      // payment lookup and fetch the order right away.
      if (params.orderId) {
        // @ts-ignore
        getOrder({marker: 'booking_order', id: parseInt(params.orderId as string)});
        return;
      }
      if (!params.paymentId) return;

      const res = await getPaymentStatus(
        {id: parseInt(params.paymentId as string)},
        false,
      ).unwrap();
      // orderId is null for subscription sessions (SDK ≥ 1.0.186) — nothing to show then.
      if (res && res.orderId != null) {
        setFallbackOrderId(res.orderId);
        getOrder({marker: 'booking_order', id: res.orderId});
      }
    })();
  }, [user]);

  const hasError = !!params?.error;
  const showLoading = !hasError && !data && isFetching;
  const showFallbackSuccess = !hasError && !data && !isFetching;

  return (
    <Screen
      className={'gap-6'}
      isFull
      background
      edges={['header', 'horizontal']}>
      <View className={'rounded-md bg-muted w-full p-4'}>
        {hasError && (
          <View>
            <Paragraph size={30} color={'primary'}>
              Something went wrong
            </Paragraph>
            <Paragraph size={30} color={'light'}>
              {params.error}
            </Paragraph>
          </View>
        )}
        {showLoading && (
          <View className={'items-center py-8 gap-3'}>
            <ActivityIndicator color={Colors.primary} />
            <Paragraph size={16} color={'light'}>
              Confirming your booking…
            </Paragraph>
          </View>
        )}
        {showFallbackSuccess && (
          <View className={'items-center gap-2 py-4'}>
            <Paragraph size={30} color={'primary'}>
              Booking confirmed
            </Paragraph>
            {fallbackOrderId ? (
              <Paragraph size={20} color={'white'}>
                № {fallbackOrderId}
              </Paragraph>
            ) : null}
            <Paragraph size={20} color={'white'}>
              Your booking has been placed
            </Paragraph>
            <Paragraph size={24} color={'primary'}>
              See you soon!
            </Paragraph>
          </View>
        )}
        {data && !hasError && (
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
