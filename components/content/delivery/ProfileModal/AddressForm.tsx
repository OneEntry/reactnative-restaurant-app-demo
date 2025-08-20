import React, {useMemo, useRef} from 'react';
import {Alert, Keyboard, KeyboardAvoidingView, View} from 'react-native';
import CustomInput from '@/components/shared/CustomInput';
import {Paragraph} from '@/components/shared/Paragraph';
import {useAuth} from '@/state/contexts/AuthContext';
import {setAddress} from '@/state/reducers/orderSlice';
import {OsmAutocomplete} from '@/components/shared/OsmAutocomplete';
import {Formik, FormikProps, FormikValues} from 'formik';
import AppButton from '@/components/shared/AppButton';
import {api} from '@/api/api';
import {IError} from 'oneentry/dist/base/utils';

type Props = {

}

const AddressForm: React.FC<Props> = ({}) => {
  const {userData, user, refetch} = useAuth();
  const ref = useRef<FormikProps<FormikValues>>(null);

  const onSubmit = async (values: any) => {
    try {
      if (user?.formIdentifier) {
        const res = await api.Users.updateUser({
          formIdentifier: user.formIdentifier,
          formData: [
            {
              marker: 'user_address',
              value: values['user_address'],
              type: 'string',
            },
            {
              marker: 'user_flat',
              value: values['user_flat'],
              type: 'string',
            },
            {
              marker: 'user_floor',
              value: values['user_floor'],
              type: 'string',
            },
          ],
        });

        if ((res as IError)?.statusCode >= 400) {
          throw new Error((res as IError)?.message);
        }

        refetch();
        ref?.current?.resetForm({
          values: {
            user_address: values?.user_address,
            user_flat: values?.user_flat,
            user_floor: values?.user_floor,
          },
        });
        Keyboard.dismiss();
      }
    } catch (e) {
      // @ts-ignore
      Alert.alert(e?.message?.toString())
    }
  };

  return(
    <Formik initialValues={{
      user_address: userData?.user_address,
      user_flat: userData?.user_flat,
      user_floor: userData?.user_floor,
    }} innerRef={ref} onSubmit={onSubmit}>
      {({values, handleSubmit, handleChange, dirty, setFieldValue}) => (
        <View className={'gap-5'}>
          <View className={'items-start gap-2'}>
            <OsmAutocomplete
              showTitle={false}
              initialValue={values?.user_address}
              onSelect={place => setFieldValue('user_address', place.display_name)}
            />
          </View>
          <View className={'flex-row items-center'}>
            <View className={'items-start gap-2 flex-1'}>
              <Paragraph className={'w-[110px]'}>Floor</Paragraph>
              <CustomInput
                style={{width: 60, height: 32, fontSize: 14}}
                value={values?.user_floor}
                onChangeText={handleChange('user_floor')}
                type={'compact'}
              />
            </View>
            <View className={'items-start gap-2 flex-1'}>
              <Paragraph className={'w-[110px]'}>Flat</Paragraph>
              <CustomInput
                style={{width: 60, height: 32, fontSize: 14}}
                value={values?.user_flat}
                onChangeText={handleChange('user_flat')}
                type={'compact'}
              />
            </View>
          </View>
          <AppButton
            onPress={() => {
              handleSubmit();
            }}
            style={{width: 82}}
            title={dirty ? 'Save' : 'Edit'}
            isInline
            type={'sm'}
          />
        </View>
      )}
    </Formik>
  );
};

export default AddressForm;
