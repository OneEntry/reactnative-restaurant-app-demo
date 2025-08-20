import React from 'react';
import {View} from 'react-native';
import CustomImage from '@/components/shared/CustomImage';
import AppButton from '@/components/shared/AppButton';
import {router} from 'expo-router';
import {useAppSelector} from '@/state/hooks';

type Props = {};

const IndexPageContent: React.FC<Props> = ({}) => {
  const {restaurants_logo, booking_category_button, delivery_category_button} =
    useAppSelector(state => state.systemContentReducer.content);

  return (
    <View className={'justify-between flex-1 pb-[63px]'}>
      <View className={'justify-center items-center flex-1'}>
        <CustomImage
          width={251}
          height={210}
          source={restaurants_logo}
          transparent
        />
      </View>
      <View className={'gap-y-5'}>
        <AppButton
          color={'muted'}
          onPress={() => router.navigate('/(booking)/restaurants')}
          paragraphColor={'primary'}>
          {booking_category_button}
        </AppButton>
        <AppButton
          onPress={() => router.navigate('/(delivery)/menu')}
          color={'primary'}>
          {delivery_category_button}
        </AppButton>
      </View>
    </View>
  );
};

export default IndexPageContent;
