import React, {Dispatch, memo, useContext, useEffect} from 'react';
import {Alert, Keyboard, View} from 'react-native';
import useTextManager from './hooks/useTextManager';
import {useAppSelector} from '@/state/hooks';
import {Redirect, router, useLocalSearchParams} from 'expo-router';
import {useActivateMeMutation} from '@/api';
import {useAuth} from '@/state/contexts/AuthContext';
import AppButton from '@/components/shared/AppButton';

type Props = {
  setValue: Dispatch<string>;
  value: string;
};

const OtpKeyboard: React.FC<Props> = ({setValue, value}) => {
  const {verify_now_text} = useAppSelector(
    state => state.systemContentReducer.content,
  );
  const [activateUser, {data, isLoading, error}] = useActivateMeMutation();
  const redirectTo = useAppSelector(state => state.systemContentReducer.redirectTo);

  const {signIn, user} = useAuth();
  const params = useLocalSearchParams();
  // const {lastVisitedTab} = useHistoryContext();

  const onSubmitPress = async () => {
    if (value.length < 6) {
      return;
    }
    Keyboard.dismiss();
    try {
      if (params.event === 'activate') {
        if (params.method && params.password) {
          activateUser({
            marker: params.method as string,
            identifier: params.identifier as string,
            code: value,
          });
        }
      }

      if (params.event === 'reset') {
        router.navigate(
          `/auth/new_password?code=${value}&identifier=${params.identifier}&marker=${params.method || 'email'}`,
        );
      }
    } catch (e: any) {
      Alert.alert(e.message);
    }
  };

  useEffect(() => {
    if (error) {
      Alert.alert(error);
    }
  }, [error]);

  useEffect(() => {
    if (data) {
      signIn({
        authData: [
          {
            marker: 'email',
            value: params.identifier as string,
          },
          {
            marker: 'password',
            value: params.password as string,
          },
        ],
      });
    }
  }, [data]);

  const {onSubmit} = useTextManager({
    maxLength: 6,
    onPress: setValue,
    onSubmitPress,
  });

  if (user) {
    return (
      <Redirect
        // @ts-ignore
        href={redirectTo || '/(delivery)/menu'}
      />
    );
  }

  return (
    <View className={'flex-1 items-end justify-end mb-12'}>
      <AppButton
        onPress={onSubmit}
        isLoading={isLoading}
        title={verify_now_text}
        disabled={value.length < 6}
      />
    </View>
  );
};

export default memo(OtpKeyboard);
