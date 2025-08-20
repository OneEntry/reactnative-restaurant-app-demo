import React from 'react';
import {TouchableOpacity} from 'react-native';
import {router} from 'expo-router';
import CustomImage from '@/components/shared/CustomImage';
import {Colors} from '@/constants/Colors';

type Props = {
  onPressCustom?: () => void;
  style?: 'outline' | 'default';
  color?: string;
};

const GoBackButton: React.FC<Props> = ({
  onPressCustom,
  style = 'default',
  color,
}) => {
  const onPress = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(delivery)/menu');
    }
  };

  return (
    <TouchableOpacity
      onPress={onPressCustom || onPress}
      className={
        style === 'outline'
          ? 'rounded-full p-2 border-sm border-white z-50'
          : 'rounded-full p-1 z-50'
      }
      activeOpacity={0.7}>
      <CustomImage
        transparent
        width={20}
        height={20}
        source={require('../../assets/icons/arrow.svg')}
      />
    </TouchableOpacity>
  );
};

export default GoBackButton;
