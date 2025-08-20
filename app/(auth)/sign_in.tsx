import React, {useState} from 'react';
import {Screen} from '@/components/shared/Screen';
import SignInForm from '@/components/auth/sign_in/SignInForm';
import ResetPassButton from '@/components/auth/sign_in/ResetPassButton';
import {Keyboard, View} from 'react-native';
import SignInButton from '@/components/auth/sign_in/SignInButton';
import AppButton from '@/components/shared/AppButton';
import {router} from 'expo-router';
import {InputValue} from '@/components/shared/CustomInput';
import {useAppSelector} from '@/state/hooks';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

type Props = {};

const SignIn: React.FC<Props> = ({}) => {
  const [login, setLogin] = useState<string>('');
  const [pass, setPass] = useState<string>('');
  const {bottom} = useSafeAreaInsets();
  const {create_account_text} = useAppSelector(
    state => state.systemContentReducer.content,
  );

  return (
    <Screen
      className={'justify-between'}
      background
      isFull
      edges={['header', 'horizontal']}>
      <SignInForm
        login={login}
        setLogin={setLogin}
        pass={pass}
        setPass={setPass}
      />
      <View style={{marginBottom: bottom + 30}} className={'gap-y-[20px]'}>
        <View className={'gap-y-4'}>
          <SignInButton login={login} password={pass} />
          <ResetPassButton />
        </View>
        <View>

        </View>
          <AppButton
            isInline
            title={create_account_text}
            onPress={() => router.navigate('/(auth)/sign_up')}
          />
      </View>
    </Screen>
  );
};

export default SignIn;
