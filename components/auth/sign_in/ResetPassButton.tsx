import React from 'react';
import {TouchableOpacity, View} from 'react-native';
import {Paragraph} from '@/components/shared/Paragraph';
import {useAppSelector} from '@/state/hooks';
import {router} from 'expo-router';

type Props = {};

const ResetPassButton: React.FC<Props> = ({}) => {
  const {reset_password_text, forgot_password_text} = useAppSelector(
    state => state.systemContentReducer.content,
  );

  const onRequestResetPassword = async () => {
    router.navigate('/(auth)/reset' as any);
  };

  return (
    <View className={'flex-row mt-2.5 items-center justify-between'}>
      <Paragraph size={20} color={'mid'}>{forgot_password_text}</Paragraph>
      <TouchableOpacity onPress={onRequestResetPassword} activeOpacity={0.7}>
        <Paragraph color={'white'} size={20}>
          {reset_password_text}
        </Paragraph>
        <View className={'h-[1px] bg-blue w-full'} />
      </TouchableOpacity>
    </View>
  );
};

export default ResetPassButton;
