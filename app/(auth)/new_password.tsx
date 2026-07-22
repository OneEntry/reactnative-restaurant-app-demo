import React, {useState} from 'react';
import {Alert, View} from 'react-native';
import {Screen} from '@/components/shared/Screen';
import CustomInput from '@/components/shared/CustomInput';
import AppButton from '@/components/shared/AppButton';
import {useResetPasswordMutation} from '@/api';
import {router, useLocalSearchParams} from 'expo-router';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useAppSelector} from '@/state/hooks';
import {Paragraph} from '@/components/shared/Paragraph';

type Props = {};

const NewPassword: React.FC<Props> = ({}) => {
  const params = useLocalSearchParams<{code?: string; identifier?: string; marker?: string}>();
  const [password, setPassword] = useState<string>('');
  const [repeat, setRepeat] = useState<string>('');
  const [resetPassword, {isLoading}] = useResetPasswordMutation();
  const {bottom} = useSafeAreaInsets();
  const {reset_password_text, sign_in_text} = useAppSelector(
    state => state.systemContentReducer.content,
  );

  const onSubmit = async () => {
    if (!password || password.length < 4) {
      Alert.alert('Password must be at least 4 characters');
      return;
    }
    if (password !== repeat) {
      Alert.alert('Passwords do not match');
      return;
    }
    if (!params.code || !params.identifier) {
      Alert.alert('Reset link is invalid or expired');
      return;
    }
    try {
      await resetPassword({
        marker: params.marker || 'email',
        identifier: params.identifier,
        code: params.code,
        password,
      }).unwrap();
      Alert.alert('Password updated. Please sign in.');
      router.replace('/(auth)/sign_in');
    } catch (e: any) {
      Alert.alert(e?.message ?? 'Failed to reset password');
    }
  };

  return (
    <Screen className={'justify-between'} background isFull edges={['header', 'horizontal']}>
      <View className={'my-10'}>
        <Paragraph size={20} color={'white'} weight={'500'}>
          {reset_password_text || 'Set new password'}
        </Paragraph>
      </View>
      <View className={'flex-1 gap-y-5'}>
        <CustomInput
          title={'New password'}
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          autoCapitalize={'none'}
          textContentType={'oneTimeCode'}
          autoComplete={'off'}
          passwordRules={''}
        />
        <CustomInput
          title={'Repeat password'}
          secureTextEntry
          value={repeat}
          onChangeText={setRepeat}
          autoCapitalize={'none'}
          textContentType={'oneTimeCode'}
          autoComplete={'off'}
          passwordRules={''}
          onSubmitEditing={onSubmit}
        />
      </View>
      <View style={{marginBottom: bottom + 30}}>
        <AppButton title={sign_in_text?.toUpperCase() || 'SAVE'} isLoading={isLoading} onPress={onSubmit} />
      </View>
    </Screen>
  );
};

export default NewPassword;
