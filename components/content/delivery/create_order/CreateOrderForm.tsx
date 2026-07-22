import React, {useRef} from 'react';
import {Formik, FormikProps, FormikValues} from 'formik';
import {useGetFormByMarkerQuery} from '@/api';
import FlexLoader from '@/components/shared/FlexLoader';
import {useFormConfig} from '@/hooks/useFormConfig';
import {IAttributes, IError} from 'oneentry/dist/base/utils';
import {ISessionEntity} from 'oneentry/dist/payments/paymentsInterfaces';
import {IBaseOrdersEntity} from 'oneentry/dist/orders/ordersInterfaces';
import {isError} from '@/api/utils/isError';
import {
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import SelectTimeForOrder from '@/components/content/delivery/create_order/SelectTimeForOrder';
import SelectPaymentMethod from '@/components/shared/SelectPaymentMethod';
import CommentForOrder from '@/components/content/delivery/create_order/CommentForOrder';
import CustomerPhoneForOrder from '@/components/content/delivery/create_order/CustomerPhoneForOrder';
import {useAuth} from '@/state/contexts/AuthContext';
import {clearOrder} from '@/state/reducers/orderSlice';
import {OsmAutocomplete} from '@/components/shared/OsmAutocomplete';
import CustomInput from '@/components/shared/CustomInput';
import {useAppDispatch, useAppSelector} from '@/state/hooks';
import AppButton from '@/components/shared/AppButton';
import {api} from '@/api/api';
import {router} from 'expo-router';
import {IOrdersFormData} from 'oneentry/dist/orders/ordersInterfaces';
import dayjs from 'dayjs';
import {clearCart} from '@/state/reducers/userStateSlice';
import * as yup from 'yup';
import {parseUserAddress} from '@/utils/userAddress';
import {storage} from '@/api/api';

// Mirror of AddressForm's MMKV cache key — /me is currently broken from RN
// so we fall back to the last saved address the user typed in the profile.
const ADDRESS_CACHE_KEY = 'user_address_cache';

type Props = {};

// The `delivery_order` form on the CMS side exposes: delivery_time, delivery_address,
// contact_phone, comment, alt_phone, addresses. `apartment_number` and `floor` do NOT
// exist as top-level markers — they live inside the `addresses` json payload.
const DELIVERY_TIME_INTERVAL_MIN = 30;

const CreateOrderForm: React.FC<Props> = ({}) => {
  const {data, isLoading, error} = useGetFormByMarkerQuery({marker: 'delivery_order'});
  const delivery = useAppSelector(state => state.systemContentReducer.systemProducts?.delivery);

  const {fields, initialValues, validationSchema} = useFormConfig(data?.attributes as unknown as IAttributes[]);
  const ref = useRef<FormikProps<FormikValues>>(null);

  const {userData} = useAuth();

  const cart = useAppSelector(state => state.userStateReducer.cart);
  const {apply_text} = useAppSelector(state => state.systemContentReducer.content);
  const dispatch = useAppDispatch();

  const onChangeDate = (value: string) => {
    const times = value.split(' ');
    ref?.current?.setFieldValue('delivery_time_time', times[1]);
    ref?.current?.setFieldValue('delivery_time_date', times[0]);
  };

  const createSession = async (id: number) => {
    if (!id) throw new Error('Missing order id');
    const session = (await api.Payments.createSession(id, 'session')) as ISessionEntity | IError;
    if (isError(session)) throw new Error(session?.message || 'Failed to create payment session');
    if (!session?.paymentUrl) throw new Error('Payment session has no paymentUrl');
    router.replace({
      pathname: '/stripe_payment',
      params: {paymentUrl: session.paymentUrl, id: session.id},
    });
  };

  const onConfirmOrder = async (values: FormikValues) => {
    try {
      const formData: IOrdersFormData[] = [];

      // Send only CMS-declared markers. Anything Formik holds locally (like the
      // apartment_number / floor UI inputs) is packed into the `addresses` json below.
      Object.keys(fields).forEach(key => {
        const field = fields[key];
        const value = values[key];
        if (!value) return;
        if (field?.type === 'time' || field?.type === 'date') return;
        if (field?.type === 'entity') {
          formData.push({marker: key, value: [value], type: 'entity'} as IOrdersFormData);
          return;
        }
        formData.push({marker: key, value, type: field?.type} as IOrdersFormData);
      });

      if (values.delivery_time_date && values.delivery_time_time) {
        const start = dayjs(values.delivery_time_date + ' ' + values.delivery_time_time);
        formData.push({
          marker: 'delivery_time',
          value: [[start.toISOString(), start.add(DELIVERY_TIME_INTERVAL_MIN, 'minutes').toISOString()]],
          type: 'timeInterval',
        } as IOrdersFormData);
      }

      // `addresses` is the CMS-approved container for the full address record.
      // Matches nextjs-restaurant's storage shape — an array of address objects.
      if (values.delivery_address || values.apartment_number || values.floor) {
        formData.push({
          marker: 'addresses',
          value: JSON.stringify([{
            address: values.delivery_address ?? '',
            flat: values.apartment_number ?? '',
            floor: values.floor ?? '',
            selected: true,
          }]),
          type: 'json',
        } as IOrdersFormData);
      }

      const result = (await api.Orders.createOrder('delivery_order', {
        formData,
        formIdentifier: 'delivery_order',
        paymentAccountIdentifier: values.payment_method,
        products: cart.map(item => ({productId: item.id, quantity: item.quantity}))
          .concat(delivery ? [{productId: delivery.id, quantity: 1}] : []),
      })) as IBaseOrdersEntity | IError;

      if (isError(result)) throw new Error(result.message);

      // Explicitly wipe the server-side cart. OneEntry does NOT clear it when
      // an order is created; without this the next login/hydration merges the
      // stale cart back into Redux via `initializeUserState`, and the user
      // sees their just-ordered items back in the cart. Best-effort — a
      // failure here shouldn't block the confirmation flow.
      try {
        await api.Users.setCart({items: []} as any);
      } catch (cartErr) {
        console.warn('post-order cart clear failed', cartErr);
      }

      if (result?.paymentAccountIdentifier === 'stripe') {
        await createSession(result.id);
      } else {
        // Cash: no external redirect, clear immediately. Pass the orderId so
        // the confirmation screen can look up the order directly (paymentId
        // isn't produced for cash flows).
        dispatch((clearCart as any)());
        dispatch((clearOrder as any)());
        router.replace({
          pathname: '/(delivery)/message',
          params: {orderId: String(result.id)},
        });
      }
    } catch (e: any) {
      console.error(e);
      Alert.alert('Error confirming order', e?.message ?? 'Unknown error');
    }
  };

  if (isLoading) return <FlexLoader />;
  if (error) throw new Error(error?.toString());

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'position' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 10 : 0}
        style={{flex: 1}}>
        <Formik
          innerRef={ref}
          enableReinitialize
          initialValues={(() => {
            // Prefer live userData, fall back to the MMKV cache written by AddressForm
            // (RN /me is currently broken — userData is often the minimal signIn fallback).
            const fromServer = parseUserAddress(userData?.user_address);
            const fromCache = parseUserAddress(storage.getString(ADDRESS_CACHE_KEY));
            const savedAddress = {
              address: fromServer.address || fromCache.address,
              flat: fromServer.flat || fromCache.flat,
              floor: fromServer.floor || fromCache.floor,
            };
            return {
              ...initialValues,
              contact_phone: (userData?.phone as string | undefined) ?? '',
              delivery_address: savedAddress.address,
              floor: savedAddress.floor,
              apartment_number: savedAddress.flat,
            };
          })()}
          validationSchema={yup.object().shape({
            ...validationSchema.fields,
            payment_method: yup.string().required('Payment method is required'),
          })}
          onSubmit={onConfirmOrder}>
          {({handleSubmit, values, errors, isSubmitting, isValid, setFieldValue}) => (
            <ScrollView contentContainerStyle={{gap: 20}} keyboardShouldPersistTaps="handled" className={'gap-5'}>
              <OsmAutocomplete
                initialValue={values.delivery_address}
                onChangeText={text => setFieldValue('delivery_address', text)}
                onSelect={place => setFieldValue('delivery_address', place.display_name)}
              />
              <View className={'flex-row gap-3 items-start'}>
                <View className={'flex-1'}>
                  <CustomInput
                    title={'Apartment'}
                    value={values.apartment_number}
                    onChangeText={value => setFieldValue('apartment_number', value)}
                    placeholder={'e.g. 12'}
                    type={'compact'}
                    keyboardType={'numbers-and-punctuation'}
                    style={{backgroundColor: undefined}}
                  />
                </View>
                <View className={'flex-1'}>
                  <CustomInput
                    title={'Floor'}
                    value={values.floor}
                    errorMessage={errors['floor'] ? (errors['floor'] as string) : ''}
                    onChangeText={value => setFieldValue('floor', value)}
                    placeholder={'e.g. 3'}
                    type={'compact'}
                    keyboardType={'numbers-and-punctuation'}
                    style={{backgroundColor: undefined}}
                  />
                </View>
              </View>
              <SelectTimeForOrder
                value={values.delivery_time_date ? dayjs(values.delivery_time_date + ' ' + values.delivery_time_time).format('YYYY-MM-DD HH:mm') : ''}
                onChange={onChangeDate}
              />
              <SelectPaymentMethod selectedOption={values.payment_method} onChange={value => setFieldValue('payment_method', value)} />
              <CommentForOrder value={values.comment} setValue={value => setFieldValue('comment', value)} />
              <CustomerPhoneForOrder value={values.contact_phone} setValue={value => setFieldValue('contact_phone', value)} />
              <AppButton isLoading={isSubmitting} className={'mt-1'} disabled={!isValid} title={apply_text}
                // @ts-ignore
                onPress={handleSubmit}
              />
            </ScrollView>
          )}
        </Formik>
      </KeyboardAvoidingView>
    </TouchableWithoutFeedback>
  );
};

export default CreateOrderForm;
