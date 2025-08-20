import React, {useEffect, useRef, useState} from 'react';
import {Formik, FormikProps, FormikValues} from 'formik';
import RestaurantSelect from '@/components/content/booking/CreateBooking/RestaurantSelect';
import {useAppSelector} from '@/state/hooks';
import {Alert, FlatList, Keyboard, KeyboardAvoidingView, View} from 'react-native';
import CustomInput from '@/components/shared/CustomInput';
import {useGetFormByMarkerQuery} from '@/api';
import {useFormConfig} from '@/hooks/useFormConfig';
import {IAttributes, IError} from 'oneentry/dist/base/utils';
import CustomImage from '@/components/shared/CustomImage';
import {showModal} from '@/components/shared/GlobalModalPortal';
import SelectTimeModal from '@/components/shared/SelectTimeModal';
import AppButton from '@/components/shared/AppButton';
import {IOrdersFormData} from 'oneentry/dist/orders/ordersInterfaces';
import dayjs from 'dayjs';
import {router} from 'expo-router';
import {useAuth} from '@/state/contexts/AuthContext';

type Props = {

}

const BookingForm: React.FC<Props> = ({}) => {
  const {data: form} = useGetFormByMarkerQuery({marker: 'booking_order'});
  const ref = useRef<FormikProps<FormikValues>>(null);

  const {fields: formFields, initialValues, validationSchema} = useFormConfig(form?.attributes as IAttributes[]);
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const {userData} = useAuth();


  useEffect(() => {
    const showSub = Keyboard.addListener('keyboardDidShow', () => setKeyboardVisible(true));
    const hideSub = Keyboard.addListener('keyboardDidHide', () => setKeyboardVisible(false));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const onSubmit = async (values: FormikValues) => {
    const formData: IOrdersFormData[] = [];

    Object.entries(values).map(([key, value]) => {
        if (!value) {
          return;
        }
        const field = formFields[key];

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

    formData.push({
      marker: 'time_slot',
      value: [[
        dayjs(values.time_slot_date + ' ' + values.time_slot_time).toISOString(),
        dayjs(values.time_slot_date + ' ' + values.time_slot_time).add(15, 'minutes').toISOString(),
      ]],
      type: 'timeInterval',
    });

    return router.push({
      pathname: '/(booking)/submit_booking',
      params: { formData: JSON.stringify(formData) },
    })
  }

  const onCalendarPress = (restaurant: number) => {
    showModal(<SelectTimeModal onChange={(value: string) => {
      const times = value.split(' ');
      ref?.current?.setFieldValue('time_slot_time', times[1]);
      ref?.current?.validateField('time_slot_time');
      ref?.current?.setFieldValue('time_slot_date', times[0]);
    }} pageId={restaurant} />);
  }

  const onTimePress = (restaurant: number) => {
    showModal(<SelectTimeModal onChange={(value: string) => {
      const times = value.split(' ');
      ref?.current?.setFieldValue('time_slot_time', times[1]);
      ref?.current?.validateField('time_slot_time');
      ref?.current?.setFieldValue('time_slot_date', times[0]);
    }} pageId={restaurant} />);
  }

  return (
    <Formik
      innerRef={ref}
      initialValues={{...initialValues, phone: userData?.phone, name: userData?.username, surname: userData?.surname}}
      validationSchema={validationSchema}
      onSubmit={onSubmit}
    >
      {({handleChange, handleBlur, handleSubmit, values, errors, touched, isSubmitting, isValid, dirty, setFieldValue, validateOnChange}) => (
        <View className={'gap-3 h-full'}>
          <RestaurantSelect
            error={errors?.restaurant as string || ''}
            value={values.restaurant}
            setValue={(value) => {setFieldValue('restaurant', value);}}
            title={formFields?.restaurant?.title}
          />

          {values.restaurant && (
            <FlatList
              numColumns={2}
              data={Object.entries(formFields).filter(([key, value]) => value?.type !== 'entity')}
              columnWrapperStyle={{gap: 20}}
              contentContainerStyle={{gap: 20}}
              renderItem={({item: [marker, {title, placeholder, icon}]}) =>
                <View className={'flex-1'}>
                  <CustomInput
                    title={title}
                    onPress={() => marker === 'time_slot_date'
                      && onCalendarPress(values.restaurant)
                      || marker === 'time_slot_time'
                      && onTimePress(values.restaurant)
                    }
                    onPressIcon={() => marker === 'time_slot_date'
                      && onCalendarPress(values.restaurant)
                      || marker === 'time_slot_time'
                      && onTimePress(values.restaurant)
                    }
                    errorMessage={errors[marker] ? errors[marker] as string : ''}
                    placeholder={placeholder}
                    value={values[marker]}
                    onChangeText={(value) => setFieldValue(marker, value)}
                    Icon={icon && <CustomImage width={20} height={20} source={icon?.downloadLink || ''} />}
                  />
                </View>
              }
            />
          )}

          {!keyboardVisible && (
            <View className={'absolute bottom-28 w-full'}>
              <AppButton
                isLoading={isSubmitting}
                title={'Submit'}
                onPress={() => handleSubmit()}
              />
            </View>
          )}
        </View>
      )}
    </Formik>
  );
};

export default BookingForm;
