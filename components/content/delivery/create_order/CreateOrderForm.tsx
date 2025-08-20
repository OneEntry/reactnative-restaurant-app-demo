import React, {useEffect, useRef} from 'react';
import {Formik, FormikProps, FormikValues} from 'formik';
import {useGetFormByMarkerQuery} from '@/api';
import FlexLoader from '@/components/shared/FlexLoader';
import {useFormConfig} from '@/hooks/useFormConfig';
import {IAttributes, IError} from 'oneentry/dist/base/utils';
import {
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableWithoutFeedback,
  View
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

type Props = {

}

const CreateOrderForm: React.FC<Props> = ({}) => {
  const {data, isLoading, error} = useGetFormByMarkerQuery({
    marker: 'delivery_order',
  });
  const delivery = useAppSelector(state => state.systemContentReducer.systemProducts?.delivery);

  const {fields, initialValues, validationSchema} = useFormConfig(data?.attributes as IAttributes[]);
  const ref = useRef<FormikProps<FormikValues>>(null);

  const {userData} = useAuth();

  const cart = useAppSelector(state => state.userStateReducer.cart);
  const {apply_text, empty_cart_text} = useAppSelector(
    state => state.systemContentReducer.content,
  );
  const dispatch = useAppDispatch();

  const onChangeDate = (value: string) => {
    const times = value.split(' ');
    ref?.current?.setFieldValue('delivery_time_time', times[1]);
    ref?.current?.setFieldValue('delivery_time_date', times[0]);
  };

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
        },
      });
    }
  };

  const onConfirmOrder = async (values: FormikValues) => {
    try {
      const formData: IOrdersFormData[] = [];

      Object.entries(values).map(([key, value]) => {
        if (!value || key === 'payment_method') {
          return;
        }
        const field = fields[key];

        if (field?.type !== 'entity') {
          if (field?.type !== 'time' && field?.type !== 'date') {
            formData.push({
              marker: key,
              value: value,
              type: field?.type,
            });
          }
        } else {
          formData.push({
            marker: key,
            value: [value],
            type: 'entity',
          });
        }

        return;
      });

      if (values.delivery_time_date && values.delivery_time_time) {
        formData.push({
          marker: 'delivery_time',
          value: [[
            dayjs(values.delivery_time_date + ' ' + values.delivery_time_time).toISOString(),
            dayjs(values.delivery_time_date + ' ' + values.delivery_time_time).add(30, 'minutes').toISOString()
          ]],
          type: 'timeInterval',
        });
      }

      // Send the order data to the OneEntry API
      const result = await api.Orders.createOrder('delivery_order', {
        formData: formData,
        formIdentifier: 'delivery_order',
        paymentAccountIdentifier: values.payment_method,
        products: cart.map(item => ({
          productId: item.id,
          quantity: item.quantity,
        })).concat(delivery ? [{productId: delivery.id, quantity: 1}] : []),
      });

      if ((result as IError).statusCode >= 400) {
        throw new Error((result as IError).message);
      }

      if (result?.paymentAccountIdentifier === 'stripe') {
        await createSession(result.id);
      }

      // @ts-ignore
      dispatch(clearCart());
      dispatch(clearOrder());
    } catch (e: any) {
      console.error(e);
      Alert.alert('Error confirming order', e.message);
    }
  };

  if (isLoading) return <FlexLoader />
  if (error) throw new Error(error?.toString());

  return(
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'position' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 10 : 0}
        style={{flex: 1}}
      >
    <Formik
      innerRef={ref}
      initialValues={{
        ...initialValues,
        contact_phone: userData?.phone,
        delivery_address: userData?.user_address,
        floor: userData?.user_floor,
        apartment_number: userData?.user_flat
    }}
      validationSchema={yup.object().shape({
        ...validationSchema.fields,
        payment_method: yup.string().required('Payment method is required'),
      })}
      onSubmit={onConfirmOrder}
    >
      {({handleChange, handleBlur, handleSubmit, values, errors, touched, isSubmitting, isValid, dirty, setFieldValue}) => (
        <ScrollView
          contentContainerStyle={{ gap: 20 }}
          keyboardShouldPersistTaps="handled"
          className={'gap-5'}>
          <OsmAutocomplete
            initialValue={values.delivery_address}
            onSelect={place => setFieldValue('delivery_address', place.display_name)}
          />
          <View className={'flex-row gap-3 items-start'}>
            <View className={'flex-1'}>
              <CustomInput
                title={fields?.apartment_number.title}
                value={values.apartment_number}
                onChangeText={value => setFieldValue('apartment_number', value)}
                placeholder={fields?.apartment_number.placeholder}
                type={'compact'}
                keyboardType={'numbers-and-punctuation'}
                style={{backgroundColor: undefined}}
              />
            </View>
            <View className={'flex-1'}>
              <CustomInput
                title={fields?.floor.title}
                value={values.floor}
                errorMessage={errors['floor'] ? errors['floor'] as string : ''}
                onChangeText={value => setFieldValue('floor', value)}
                placeholder={fields?.floor.placeholder}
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
          <CustomerPhoneForOrder
            value={values.contact_phone}
            setValue={value => setFieldValue('contact_phone', value)}
          />
          <AppButton
            isLoading={isSubmitting}
            className={'mt-1'}
            disabled={!isValid}
            title={apply_text}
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
