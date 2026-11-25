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
import {isError} from '@/api/utils/isError';
import {useAppDispatch, useAppSelector} from '@/state/hooks';
import {Paragraph} from '@/components/shared/Paragraph';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import CustomInput from '@/components/shared/CustomInput';
import {useFormConfig} from '@/hooks/useFormConfig';
import {Formik, FormikProps, FormikValues} from 'formik';
import AppButton from '@/components/shared/AppButton';
import {IAuthFormData, ISignUpData} from 'oneentry/dist/auth-provider/authProvidersInterfaces';
import {Redirect, router} from 'expo-router';
import {api} from '@/api/api';
import {useAuth} from '@/state/contexts/AuthContext';

type Props = {};

const CreateUserForm: React.FC<Props> = ({}) => {
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const {signIn, user} = useAuth();
  const redirectTo = useAppSelector(state => state.systemContentReducer.redirectTo);
  const {bottom} = useSafeAreaInsets();
  const {
    data: form,
    isLoading,
    refetch,
  } = useGetFormByMarkerQuery({marker: 'user'});

  const {fields: formFields, initialValues, validationSchema} = useFormConfig(form?.attributes as unknown as IAttributes[]);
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

    // Use the phone the user actually typed. Sending the hardcoded "+19999999999"
    // placeholder tied every account to an unusable SMS destination.
    const emailValue = authData.find(item => item.marker === 'email')?.value as string | undefined;
    const phoneValue = values.find(item => item.marker === 'phone')?.value as string | undefined;
    const normalizedPhone = phoneValue?.toString().trim();

    const data: ISignUpData = {
      authData,
      // SDK ≥ 1.0.186 types formData as FormDataType[]; the interface IAuthFormData has no
      // index signature, a plain object copy of the same fields does.
      formData: extraData.map(item => ({...item})),
      formIdentifier: 'user',
      notificationData: {
        email: emailValue || '',
        phonePush: normalizedPhone ? [normalizedPhone] : [],
        phoneSMS: normalizedPhone || '',
      },
    }
    try {
      const registration = await api.AuthProvider.signUp('email', data, 'en_US');

      if (!registration || isError(registration)) {
        throw new Error((registration as IError | undefined)?.message ?? 'Sign up failed');
      }

      const password = authData.find(item => item.marker === 'password')?.value as string;
      // If no activation required, log in the user automatically
      if (registration.isActive) {
        signIn({
          authData: [
            {marker: 'email', value: registration.identifier as string},
            {marker: 'password', value: password},
          ],
        }).catch(err => {
          Alert.alert('Account created but auto-login failed — please sign in.');
          console.warn('auto-signin failed', err);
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

  // After signUp → signIn succeeds, `user` is populated by AuthContext but this screen
  // has no built-in redirect — mirror SignInButton's pattern so the user lands on the app.
  if (user) {
    return (
      // @ts-ignore
      <Redirect href={redirectTo || '/(delivery)/menu'} withAnchor />
    );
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
            // Skip the confirm-only `repeat_password` field and any empty values.
            // `email_notifications` is a CMS marker for notification-channel data
            // (the SDK expects it in `notificationData`, not `formData`) — dropped here.
            const formatted = Object.entries(formFields)
              .filter(([marker]) => (
                marker !== 'repeat_password'
                && marker !== 'email_notifications'
                && values[marker] != null
                && values[marker] !== ''
              ))
              .map(([marker, {type}]) => ({
                marker,
                type,
                value: values[marker],
              }));
            return await onSubmit(formatted);
          }}
        >
          {({ handleChange, handleBlur, handleSubmit, values, errors, touched, isSubmitting, isValid, dirty }) => (
            <>
              {Object.entries(formFields).map(([marker, {title, placeholder}], index) => {
                if (marker === 'email_notifications') return null;
                const isPassword = marker === 'password' || marker === 'repeat_password';
                return (
                  <View key={marker + index}>
                    <View style={{ marginBottom: 12 }}>
                      <CustomInput
                        title={title}
                        errorMessage={touched[marker] && errors[marker] ? errors[marker] as string : ''}
                        placeholder={placeholder}
                        value={values[marker]}
                        onChangeText={handleChange(marker)}
                        onBlur={handleBlur(marker)}
                        secureTextEntry={isPassword}
                        autoCapitalize={marker === 'email' ? 'none' : 'sentences'}
                        // Disable iOS Strong Password / AutoFill overlay — otherwise iOS
                        // floats a suggestion sheet that visually covers the repeat-password
                        // field and the submit button, and it prefills without user intent.
                        autoComplete={isPassword ? 'off' : undefined}
                        textContentType={isPassword ? 'oneTimeCode' : 'none'}
                        passwordRules={isPassword ? '' : undefined}
                        importantForAutofill={isPassword ? 'no' : undefined}
                        spellCheck={isPassword ? false : undefined}
                      />
                    </View>
                  </View>
                );
              })}
                <AppButton
                  onPress={() => handleSubmit()}
                  title={sign_up_text}
                  isLoading={isSubmitting}
                  disabled={!isValid || !dirty}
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
