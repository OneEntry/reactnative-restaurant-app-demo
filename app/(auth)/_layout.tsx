import React from 'react';
import {Stack} from 'expo-router';
import CustomHeader from '@/components/shared/CustomHeader';
import {useAppSelector} from '@/state/hooks';

const AuthLayout: React.FC = ({}) => {
  const {
    verification,
    forgot_password_text,
    reset_password_text,
    sign_in_text,
    sign_up_text,
  } = useAppSelector(state => state.systemContentReducer.content);

  return (
    <Stack
      initialRouteName={'index'}
      screenOptions={{
        header: props => <CustomHeader isAuth={true} {...props} />,
        headerTransparent: true,
        contentStyle: {backgroundColor: 'black'},
      }}>
      <Stack.Screen name={'index'} options={{headerShown: false}} />
      <Stack.Screen name={'otp_screen'} options={{title: verification}} />
      <Stack.Screen name={'reset'} options={{title: forgot_password_text}} />
      <Stack.Screen
        name={'new_password'}
        options={{title: reset_password_text}}
      />
      <Stack.Screen name={'sign_in'} options={{title: sign_in_text}} />
      <Stack.Screen name={'sign_up'} options={{title: sign_up_text}} />
    </Stack>
  );
};

export default AuthLayout;
