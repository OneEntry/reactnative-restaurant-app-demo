import React from 'react';
import AppButton from '@/components/shared/AppButton';
import {Colors} from '@/constants/Colors';

type Props = {
  active: boolean;
  onPress: () => void;
  title: string;
  color: keyof typeof Colors;
  activeColor: keyof typeof Colors;
};

const Badge: React.FC<Props> = ({
  active,
  onPress,
  title,
  color,
  activeColor,
}) => {
  return (
    <AppButton
      isInline={!active}
      color={active ? activeColor : color}
      paragraphColor={active ? 'white' : color}
      onPress={onPress}
      title={title}
      type={'sm'}
    />
  );
};

export default Badge;
