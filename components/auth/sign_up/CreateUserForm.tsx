import React, {useEffect, useRef, useState} from 'react';
import {
  Alert,
  Button,
  RefreshControl,
  ScrollView,
  TextInput,
  View,
} from 'react-native';
import {useGetFormByMarkerQuery} from '@/api';
import {IAttributes, IError} from 'oneentry/dist/base/utils';
import {useAppDispatch, useAppSelector} from '@/state/hooks';
import {Paragraph} from '@/components/shared/Paragraph';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import CustomInput from '@/components/shared/CustomInput';
import {useFormConfig} from '@/hooks/useFormConfig';
import {Formik, FormikProps, FormikValues} from 'formik';
import AppButton from '@/components/shared/AppButton';
import {IAuthFormData, ISignUpData} from 'oneentry/dist/auth-provider/authProvidersInterfaces';
import {router} from 'expo-router';
import {signUpUser} from '@/components/auth/sign_up/SignUpButton';
import {api} from '@/api/api';
import {useAuth} from '@/state/contexts/AuthContext';

type Props = {};

const CreateUserForm: React.FC<Props> = ({}) => {
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const {signIn} = useAuth();
  const {bottom} = useSafeAreaInsets();
  const {
    data: form,
    isLoading,
    refetch,
  } = useGetFormByMarkerQuery({marker: 'user'});

  const {fields: formFields, initialValues, validationSchema} = useFormConfig(form?.attributes as IAttributes[]);
  const formikRef = useRef<FormikProps<FormikValues>>(null);

  const {sign_in_title, sign_up_text} = useAppSelector(
    state => state.systemContentReducer.content,
  );

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      refetch();
      setRefreshing(false);
    }, 3000);
  };

  // Callback function for successful form submission.
  const onSuccess = () => {
  };


  const onSubmit = async (values: IAuthFormData[]) => {
    const authMarkers = ['email', 'password'];

    const authData = values
      .filter(item => authMarkers.includes(item.marker))
      .map((item) => ({value: item.value, marker: item.marker}));
    const extraData = values.filter(item => !authMarkers.includes(item.marker));

    const data: ISignUpData = {
      authData,
      formData: extraData,
      formIdentifier: 'user',
      notificationData: {
        email: authData.find(item => item.marker === 'email')?.value || '',
        phonePush: [],
        phoneSMS: '+19999999999',
      },
    }
    try {
      const registration = await api.AuthProvider.signUp('email', data, 'en_US');

      if (!registration || (registration as IError)?.statusCode >= 400) {
        throw new Error((registration as IError).message);
      }

      const password = authData.find(item => item.marker === 'password')?.value as string;
      // If no activation required, log in the user automatically
      if (registration.isActive) {
        signIn({
          authData: [
            {
              marker: 'email',
              value: registration.identifier as string,
            },
            {
              marker: 'password',
              value: password,
            },
          ],
        });
      }

      if (!registration.isActive) {
        router.navigate(
          `/(auth)/otp_screen?event=activate&identifier=${registration?.identifier}&method=email&password=${password}`,
        );
      }

      formikRef?.current?.resetForm();
      return;
    } catch (error: any) {
      Alert.alert(error?.message);
      console.error(error);
    }
    return;
  };

  if (isLoading) {
    return null;
  }

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }>
      <View style={{gap: 20}}>
        <Paragraph size={16} color={'white'}>
          {sign_in_title}
        </Paragraph>
        <Formik
          innerRef={formikRef}
          initialValues={initialValues}
          validationSchema={validationSchema}
          onSubmit={async(values) => {
            const formatted = Object.entries(formFields)
              .filter(([marker]) => marker === 'email_notifications' || marker !== 'repeat_password' && Boolean(values[marker]))
              .map(([marker, {type}]) => ({
              marker,
              type,
              value: marker === 'email_notifications' ? values['email'] : values[marker],
            }));
            return await onSubmit(formatted);
          }}
        >
          {({ handleChange, handleBlur, handleSubmit, values, errors, touched, isSubmitting, isValid, dirty }) => (
            <>
              {Object.entries(formFields).map(([marker, {label, placeholder}], index) => (
                <View key={marker + index}>
                  {marker !== 'email_notifications' && (
                    <View style={{ marginBottom: 12 }}>
                      <CustomInput
                        title={label}
                        errorMessage={touched[marker] && errors[marker] ? errors[marker] as string : ''}
                        placeholder={placeholder}
                        value={values[marker]}
                        onChangeText={handleChange(marker)}
                        onBlur={handleBlur(marker)}
                        secureTextEntry={marker === 'password' || marker === 'repeat_password'}
                        autoCapitalize={marker === 'email' ? 'none' : 'sentences'}
                      />
                    </View>
                  )}
                </View>
              ))}
                <AppButton
                  onPress={handleSubmit}
                  title={sign_up_text}
                  isLoading={isSubmitting}
                  disabled={isValid && !dirty}
                />
            </>
          )}
        </Formik>
      </View>
      <View style={{paddingVertical: bottom + 50}} />
    </ScrollView>
  );
};

export default CreateUserForm;
