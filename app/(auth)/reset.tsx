import React, {useState} from 'react';
import {Alert, View} from 'react-native';
import {Screen} from '@/components/shared/Screen';
import CustomInput from '@/components/shared/CustomInput';
import AppButton from '@/components/shared/AppButton';
import {useGenerateOTPMutation} from '@/api';
import {router} from 'expo-router';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useAppSelector} from '@/state/hooks';
import {Paragraph} from '@/components/shared/Paragraph';

type Props = {};

const Reset: React.FC<Props> = ({}) => {
  const [email, setEmail] = useState<string>('');
  const [generateOTP, {isLoading}] = useGenerateOTPMutation();
  const {bottom} = useSafeAreaInsets();
  const {reset_password_text, apply_text, forgot_password_text} = useAppSelector(
    state => state.systemContentReducer.content,
  );

  const onRequestReset = async () => {
    if (!email.trim()) {
      Alert.alert('Please enter your email');
      return;
    }
    try {
      const res = await generateOTP({
        marker: 'email',
        identifier: email.trim(),
        // Backend event marker (from OneEntry admin → Events → "Reset otp",
        // type "Change Password", email handler). Sending `reset` used to
        // silently create the code without dispatching an email because no
        // event with that marker existed.
        event: 'reset_otp',
      }).unwrap();
      if (!res) throw new Error('Failed to send code');
      router.replace(
        `/(auth)/otp_screen?event=reset_otp&identifier=${encodeURIComponent(email.trim())}&method=email` as any,
      );
    } catch (e: any) {
      Alert.alert(e?.message ?? 'Failed to send reset code');
    }
  };

  return (
    <Screen className={'justify-between'} background isFull edges={['header', 'horizontal']}>
      <View className={'my-10 gap-3'}>
        <Paragraph size={20} color={'white'} weight={'500'}>
          {reset_password_text || 'Reset password'}
        </Paragraph>
        <Paragraph size={14} color={'light'} weight={'400'}>
          {forgot_password_text
            ? `${forgot_password_text}. We'll send a verification code to your email.`
            : "Enter your email — we'll send a verification code."}
        </Paragraph>
      </View>
      <View className={'flex-1 gap-y-5'}>
        <CustomInput
          title={'E-mail'}
          keyboardType={'email-address'}
          autoCapitalize={'none'}
          value={email}
          onChangeText={setEmail}
          onSubmitEditing={onRequestReset}
        />
      </View>
      <View style={{marginBottom: bottom + 30}}>
        <AppButton title={apply_text?.toUpperCase() || 'SEND CODE'} isLoading={isLoading} onPress={onRequestReset} />
      </View>
    </Screen>
  );
};

export default Reset;
