import React, {useMemo} from 'react';
import {Alert, Keyboard, TextInput, View} from 'react-native';
import {Paragraph} from '@/components/shared/Paragraph';
import CustomInput from '@/components/shared/CustomInput';
import {useAuth} from '@/state/contexts/AuthContext';
import AppButton from '@/components/shared/AppButton';
import {hideModal} from '@/components/shared/GlobalModalPortal';
import {Formik, FormikConfig, FormikProps, FormikValues} from 'formik';
import Values from 'ajv/lib/vocabularies/jtd/values';
import {api} from '@/api/api';
import {IError} from 'oneentry/dist/base/utils';

type Props = {};

const ProfileForm: React.FC<Props> = ({}) => {
  const emailRef = React.useRef<TextInput>(null);
  const {userData, user, logOut, removeUser, refetch} = useAuth();
  const innerRef = React.useRef<FormikProps<FormikValues>>(null);

  const onLogout = () => {
    logOut();
    hideModal();
  };

  const onDelete = async () => {
    try {
      const res = await api.Users.deleteUser();

      if ((res as IError)?.statusCode >= 400) {
        throw new Error((res as IError)?.message);
      }

      removeUser();
      hideModal();
    } catch (e: any) {
      Alert.alert(e?.message?.toString())
    }
  };

  // @ts-ignore
  const onSubmit = async (value) => {
    try {
      if (user?.formIdentifier) {
        const res = await api.Users.updateUser({
          formIdentifier: user.formIdentifier,
          formData: [
            {
              marker: 'phone',
              value: value['phone'],
              type: 'string',
            },
            {
              marker: 'username',
              value: value['username'],
              type: 'string',
            },
            {
              marker: 'surname',
              value: value['surname'],
              type: 'string',
            }
          ],
        });

        if ((res as IError)?.statusCode >= 400) {
          throw new Error((res as IError)?.message);
        }

        refetch();
        innerRef?.current?.resetForm({
          values: {
            phone: value?.phone,
            username: value?.username,
            surname: value?.surname,
          },
        });
        Keyboard.dismiss();
      }
    } catch (e) {
      // @ts-ignore
      Alert.alert(e?.message?.toString())
    }
  };

  if (!userData) {
    return null;
  }


  return (
    <View className={'gap-3.5'}>
      <Formik innerRef={innerRef} initialValues={userData} onSubmit={onSubmit}>
        {({values, handleChange, setFieldValue, dirty, handleSubmit, submitCount}) => (
          <>

            <View className={'flex-row items-center gap-2'}>
              <Paragraph className={'w-[110px]'}>Phone</Paragraph>
              <CustomInput
                style={{width: 171, height: 32, fontSize: 14}}
                value={values.phone || ''}
                onChangeText={(value) => setFieldValue('phone', value)}
                type={'compact'}
              />
            </View>

            <View className={'flex-row items-center gap-2'}>
              <Paragraph className={'w-[110px]'}>Username</Paragraph>
              <CustomInput
                style={{width: 171, height: 32, fontSize: 14}}
                value={values.username}
                onChangeText={(value) => setFieldValue('username', value)}
                type={'compact'}
              />
            </View>

            <View className={'flex-row items-center gap-2'}>
              <Paragraph className={'w-[110px]'}>Surname</Paragraph>
              <CustomInput
                style={{width: 171, height: 32, fontSize: 14}}
                value={values.surname}
                onChangeText={(value) => setFieldValue('surname', value)}
                type={'compact'}
              />
            </View>

            <View className={'flex-row gap-5'}>
              <AppButton
                onPress={() => {
                  if (!dirty) {
                    return emailRef?.current?.focus();
                  }
                  handleSubmit();
                }}
                style={{width: 82}}
                title={dirty ? 'Save' : 'Edit'}
                isInline
                type={'sm'}
              />
              <AppButton
                onPress={onLogout}
                title={'Log Out'}
                isInline
                type={'sm'}
                color={'red'}
              />
              <AppButton
                onPress={onDelete}
                title={'Delete Account'}
                isInline
                type={'sm'}
                color={'red'}
              />
            </View>
          </>
        )}
      </Formik>
    </View>
  );
};

export default ProfileForm;
