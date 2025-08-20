import React, {useState} from 'react';
import AppButton from '@/components/shared/AppButton';
import {useAppDispatch, useAppSelector} from '@/state/hooks';
import {Alert, View} from 'react-native';
import {
  IAuthPostBody,
  ISignUpData,
} from 'oneentry/dist/auth-provider/authProvidersInterfaces';
import {useAuth} from '@/state/contexts/AuthContext';
import {api} from '@/api/api';
import {IError} from 'oneentry/dist/base/utils';
import {router} from 'expo-router';

interface MethodResult {
  isActivation: boolean;
  error: string;
  isSuccess: boolean;
}

export const signUpUser = async (
  data: ISignUpData,
  password: string,
  signInFunc: (body: IAuthPostBody) => void,
): Promise<MethodResult> => {
  let methodResult = {
    isActivation: false,
    error: '',
    isSuccess: false,
  };
  try {
    const registration = await api.AuthProvider.signUp('email', data, 'en_US');

    if (!registration || (registration as IError)?.statusCode >= 400) {
      throw new Error((registration as IError).message);
    }

    // If no activation required, log in the user automatically
    if (registration.isActive) {
      signInFunc({
        authData: [
          {
            marker: 'email',
            value: registration.identifier as string,
          },
          {
            marker: 'password',
            value: password as string,
          },
        ],
      });
      methodResult.isSuccess = true;
    } else {
      methodResult.isActivation = true;
    }
  } catch (e: any) {
    methodResult.error = e?.message;
  }

  return methodResult;
};

type Props = {};

const SignUpButton: React.FC<Props> = ({}) => {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const fields = useAppSelector(state => state.signUpFieldsReducer.fields);
  const {incorrect_fields_text, sign_up_text, sign_up_title} = useAppSelector(
    state => state.systemContentReducer.content,
  );
  const {signIn} = useAuth();
  const dispatch = useAppDispatch();

  /**
   * Validates the form fields and triggers either form submission or CAPTCHA.
   */
  const verify = async () => {
    let propertiesArray = Object.keys(fields);

    const isValid = propertiesArray?.findIndex(
      property => !fields[property].valid,
    );
    if (isValid >= 0) {
      Alert.alert(incorrect_fields_text);
      return;
    }

    await onSignUp();
  };

  const onSignUp = async () => {
    try {
      const formData = Object.keys(fields).reduce(
        (
          arr: {
            marker: string;
            type: string;
            value: string;
          }[],
          field,
        ) => {
          if (field === 'repeat_password' || field === 'email_notifications') {
            return arr;
          }
          if (field === 'phone' && fields[field].value.length === 1) {
            return arr;
          }
          if (fields[field].value === '') {
            return arr;
          }

          const candidate = {
            marker: field,
            type: 'string',
            value: fields[field].value,
          };
          arr.push(candidate);
          return arr;
        },
        [],
      );
      formData.push({
        marker: 'email_notifications',
        type: 'string',
        value: fields.email.value,
      });

      //Prepare data for sign up submission
      const data: ISignUpData = {
        formIdentifier: 'user',
        authData: [
          {marker: 'email', value: fields.email.value},
          {marker: 'password', value: fields.password.value},
        ],
        formData,
        notificationData: {
          email: fields.email.value,
          phonePush: [],
          phoneSMS:
            fields.phone.value?.length > 1
              ? fields.phone.value
              : '+19991234567',
        },
      };
      const result = await signUpUser(data, fields.password.value, signIn);
      setIsLoading(false);

      if (result.isSuccess) {
        router.navigate('/(delivery)/menu');
      }

      if (result.isActivation) {
        router.navigate(
          `/(auth)/otp_screen?event=activate&identifier=${fields?.email?.value}&method=email&password=${fields?.password?.value}`,
        );
      }
      if (result.error) {
        throw new Error(result.error);
        // Toast.show({
        //     type: 'error',
        //     text1: result.error,
        // });
      }
    } catch (e: any) {
      Alert.alert(e?.message);
    }
    // Prepare form data for sign up submission
  };

  return (
    <View className={'absolute bottom-20 w-screen px-layout'}>
      <AppButton
        onPress={verify}
        title={sign_up_text}
        isLoading={isLoading}
        disabled={false}
      />
    </View>
  );
};

export default SignUpButton;
