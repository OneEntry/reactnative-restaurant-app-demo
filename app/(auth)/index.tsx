import React from 'react';
import {Navigator, router} from 'expo-router';
import {Screen} from '@/components/shared/Screen';
import {useAppSelector} from '@/state/hooks';
import {View} from 'react-native';
import CustomImage from '@/components/shared/CustomImage';
import AuthOptions from '@/components/auth/index/AuthOptions';
import {Paragraph} from '@/components/shared/Paragraph';
import GoBackButton from '@/components/shared/GoBackButton';

type Props = {};

const Index: React.FC<Props> = ({}) => {
  const {restaurants_logo, sign_in_description} =
    useAppSelector(state => state.systemContentReducer.content);
  const [mode, setMode] = React.useState<'sign_in' | 'sign_up' | undefined>();

  return (
    <Screen background isFull edges={['top', 'horizontal']}>
      <GoBackButton onPressCustom={() => {
        if (mode) {
          return setMode(undefined);
        }
        router.back();
      }} />
      <View className={'justify-end items-center gap-[85px] py-10'}>
        <CustomImage
          width={145}
          height={122}
          source={restaurants_logo}
          transparent
        />
        <Paragraph size={20} color={'white'} weight={300} className={'text-center'}>
          {sign_in_description}
        </Paragraph>
      </View>
      <AuthOptions mode={mode} setMode={setMode} />
    </Screen>
  );
};

export default Index;
