import React, {useCallback, useEffect, useState} from 'react';
import {ActivityIndicator, Modal, View} from 'react-native';
import {Screen} from '@/components/shared/Screen';
import {
  Redirect,
  router,
  useFocusEffect,
  useLocalSearchParams,
} from 'expo-router';
import WebView from 'react-native-webview';
import {useAppDispatch} from '@/state/hooks';
import {useLazyGetPaymentSessionByIdQuery} from '@/api';
import {clearCart} from '@/state/reducers/userStateSlice';
import {clearOrder} from '@/state/reducers/orderSlice';
import {Paragraph} from '@/components/shared/Paragraph';

type Props = {};

const StripePayment: React.FC<Props> = ({}) => {
  const params = useLocalSearchParams();
  const [getPaymentStatus] = useLazyGetPaymentSessionByIdQuery();
  const [bought, setBought] = useState<boolean>(false);
  const dispatch = useAppDispatch();

  const onNavigationStateChange = async (navState: {
    url: string;
    title: string;
    canGoBack: boolean;
  }) => {
    try {
      const {url} = navState;

      if (url.includes('checkout.stripe.com')) {
        return;
      }

      const res = await getPaymentStatus(
        {id: parseInt(params.id as string)},
        false,
      );

      if (res?.data) {
        // @ts-ignore
        if (
          url.includes('https://oe-restaurants.oneentry.cloud/') &&
          res?.data?.status !== 'completed'
        ) {
          if (params.isBooking) {
            return router.replace(
              `/(booking)/message?paymentId=${params.id as string}&error=Gobackerror`,
            );
          }
          return router.replace(
            `/(delivery)/message?paymentId=${params.id as string}&error=Gobackerror`,
          );
        }

        setBought(true);
        dispatch(clearCart());
        dispatch(clearOrder());

        if (params.isBooking) {
          return router.replace(
            `/(booking)/message?paymentId=${params.id as string}`,
          );
        }
        return router.replace(`/(delivery)/message?paymentId=${params.id as string}`);
      }
    } catch (e) {
      console.warn('=>(stripe_payment.tsx:36) e', e);
    }
  };

  useFocusEffect(
    useCallback(() => {
      if (params.isBooking && !params.id || !params.paymentUrl) {
        return router.replace(
          `/(booking)/restaurants`,
        );
      }
      if (!params.id || !params.paymentUrl) {
        router.replace('/(delivery)/menu');
      }
    }, [])
  );

  return (
    <Screen isFull white edges={['top', 'horizontal']}>
      <Modal>
        <View className={'h-full pt-12'}>
          <WebView
            cacheEnabled={false}
            startInLoadingState={true}
            onNavigationStateChange={onNavigationStateChange}
            renderLoading={() => <ActivityIndicator />}
            source={{uri: params.paymentUrl as string}}
            onError={error => {
              if (params.isBooking) {
                return router.replace(
                  `/(booking)/message?paymentId=${params.id as string}&error=${error?.nativeEvent?.description?.toString()}`,
                );
              }
              router.replace(
                `/(delivery)/message?paymentId=${params.id as string}&error=${error?.nativeEvent?.description?.toString()}`,
              );
            }}
            onHttpError={error => {
              if (params.isBooking) {
                return router.replace(
                  `/(booking)/message?paymentId=${params.id as string}&error=${error?.nativeEvent?.description?.toString()}`,
                );
              }
              router.replace(
                `/(delivery)/message?paymentId=${params.id as string}&error=${error?.nativeEvent?.description?.toString()}`,
              );
            }}
          />
        </View>
      </Modal>
    </Screen>
  );
};

export default StripePayment;
