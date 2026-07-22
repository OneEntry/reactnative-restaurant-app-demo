import React, {useEffect, useRef, useState} from 'react';
import {Formik, FormikProps, FormikValues} from 'formik';
import RestaurantSelect from '@/components/content/booking/CreateBooking/RestaurantSelect';
import {Alert, FlatList, Keyboard, View} from 'react-native';
import CustomInput from '@/components/shared/CustomInput';
import {useGetFormByMarkerQuery} from '@/api';
import {useFormConfig} from '@/hooks/useFormConfig';
import {IAttributes} from 'oneentry/dist/base/utils';
import CustomImage from '@/components/shared/CustomImage';
import {showModal} from '@/components/shared/GlobalModalPortal';
import SelectTimeModal from '@/components/shared/SelectTimeModal';
import AppButton from '@/components/shared/AppButton';
import {IOrdersFormData} from 'oneentry/dist/orders/ordersInterfaces';
import dayjs from 'dayjs';
import {router} from 'expo-router';
import {useAuth} from '@/state/contexts/AuthContext';

type Props = {};

const numericKeyboardTypes = new Set(['integer', 'float', 'number']);

const BookingForm: React.FC<Props> = ({}) => {
  const {data: form} = useGetFormByMarkerQuery({marker: 'booking_order'});
  const ref = useRef<FormikProps<FormikValues>>(null);

  const {fields: formFields, initialValues, validationSchema} = useFormConfig(form?.attributes as unknown as IAttributes[]);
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
    if (!values.restaurant) {
      Alert.alert('Please select a restaurant');
      return;
    }
    if (!values.time_slot_date || !values.time_slot_time) {
      Alert.alert('Please select a date and time');
      return;
    }

    const formData: IOrdersFormData[] = [];

    Object.keys(formFields).forEach(key => {
      const field = formFields[key];
      const value = values[key];
      if (value === undefined || value === null || value === '') return;
      if (field?.type === 'time' || field?.type === 'date') return;
      if (field?.type === 'entity') {
        formData.push({marker: key, value: [value], type: 'entity'} as IOrdersFormData);
        return;
      }
      // Cast numeric strings to actual numbers so backend validators accept them.
      const coerced = numericKeyboardTypes.has(field?.type ?? '') && typeof value === 'string'
        ? Number(value)
        : value;
      formData.push({marker: key, value: coerced, type: field?.type} as IOrdersFormData);
    });

    formData.push({
      marker: 'time_slot',
      value: [[
        dayjs(values.time_slot_date + ' ' + values.time_slot_time).toISOString(),
        dayjs(values.time_slot_date + ' ' + values.time_slot_time).add(30, 'minutes').toISOString(),
      ]],
      type: 'timeInterval',
    } as IOrdersFormData);

    return router.push({
      pathname: '/(booking)/submit_booking',
      params: {formData: JSON.stringify(formData)},
    });
  };

  const onCalendarPress = (restaurant: number) => {
    showModal(<SelectTimeModal onChange={(value: string) => {
      const times = value.split(' ');
      ref?.current?.setFieldValue('time_slot_time', times[1]);
      ref?.current?.validateField('time_slot_time');
      ref?.current?.setFieldValue('time_slot_date', times[0]);
    }} pageId={restaurant} />);
  };

  const onTimePress = (restaurant: number) => {
    showModal(<SelectTimeModal onChange={(value: string) => {
      const times = value.split(' ');
      ref?.current?.setFieldValue('time_slot_time', times[1]);
      ref?.current?.validateField('time_slot_time');
      ref?.current?.setFieldValue('time_slot_date', times[0]);
    }} pageId={restaurant} />);
  };

  return (
    <Formik
      innerRef={ref}
      enableReinitialize
      initialValues={{
        ...initialValues,
        // Booking form's markers are `phone`/`name`/`surname`; the user profile
        // stores the display name under `username`, so remap it here (was `name`
        // stayed blank previously, requiring the user to type it every time).
        phone: (userData?.phone as string | undefined) ?? initialValues.phone ?? '',
        name: (userData?.username as string | undefined) ?? initialValues.name ?? '',
        surname: (userData?.surname as string | undefined) ?? initialValues.surname ?? '',
      }}
      validationSchema={validationSchema}
      onSubmit={onSubmit}>
      {({handleSubmit, values, errors, isSubmitting, setFieldValue}) => (
        <View className={'gap-3 h-full'}>
          <RestaurantSelect
            error={(errors?.restaurant as string) || ''}
            value={values.restaurant}
            setValue={value => setFieldValue('restaurant', value)}
            title={formFields?.restaurant?.title}
          />

          {values.restaurant && (
            <FlatList
              numColumns={2}
              data={Object.entries(formFields).filter(([, value]) => value?.type !== 'entity')}
              columnWrapperStyle={{gap: 20}}
              contentContainerStyle={{gap: 20}}
              keyExtractor={([marker]) => marker}
              renderItem={({item: [marker, {title, placeholder, icon, type}]}) => {
                const isDateTime = marker === 'time_slot_date' || marker === 'time_slot_time';
                const openPicker = () => {
                  if (marker === 'time_slot_date') onCalendarPress(values.restaurant);
                  else if (marker === 'time_slot_time') onTimePress(values.restaurant);
                };
                return (
                  <View className={'flex-1'}>
                    <CustomInput
                      title={title}
                      onPress={isDateTime ? openPicker : undefined}
                      onPressIcon={isDateTime ? openPicker : undefined}
                      errorMessage={errors[marker] ? (errors[marker] as string) : ''}
                      placeholder={placeholder}
                      value={values[marker]?.toString()}
                      onChangeText={value => setFieldValue(marker, value)}
                      editable={!isDateTime}
                      keyboardType={numericKeyboardTypes.has(type ?? '') ? 'number-pad' : 'default'}
                      Icon={icon && <CustomImage width={20} height={20} source={icon?.downloadLink || ''} />}
                    />
                  </View>
                );
              }}
            />
          )}

          {!keyboardVisible && (
            <View className={'absolute bottom-28 w-full'}>
              <AppButton isLoading={isSubmitting} title={'Submit'} onPress={() => handleSubmit()} />
            </View>
          )}
        </View>
      )}
    </Formik>
  );
};

export default BookingForm;
