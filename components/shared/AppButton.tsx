import React from 'react';
import {
  ActivityIndicator,
  TouchableOpacity,
  TouchableOpacityProps,
  View,
  ViewStyle,
  StyleSheet,
} from 'react-native';
import {Paragraph, ParagraphProps} from '@/components/shared/Paragraph';
import {Colors} from '@/constants/Colors';
import {BlurView} from 'expo-blur';

type Props = TouchableOpacityProps & {
  title?: string;
  children?: string | React.ReactNode;
  color?: keyof typeof Colors;
  paragraphColor?: keyof typeof Colors;
  type?: 'sm' | 'lg';
  isInline?: boolean;
  isLoading?: boolean;
  LeftLogo?: React.ReactNode;
  RightLogo?: React.ReactNode;
  paragraphProps?: ParagraphProps;
};

const AppButton: React.FC<Props> = ({
  title,
  children,
  color = 'primary',
  type = 'lg',
  paragraphColor,
  isInline,
  isLoading,
  LeftLogo,
  RightLogo,
  paragraphProps,
  ...rest
}) => {
  const {disabled, style, className, ...other} = rest;

  const buttonStyles: ViewStyle = {
    backgroundColor: !isInline
      ? disabled || isLoading
        ? Colors.muted
        : Colors[color]
      : undefined,
    borderColor: isInline
      ? disabled
        ? Colors.muted
        : Colors[color]
      : undefined,
    borderWidth: isInline ? 1 : 0,
    width: type === 'lg' ? '100%' : 'auto',
    paddingHorizontal: type === 'sm' ? 10 : undefined,
    height: type === 'lg' ? 60 : 31,
    borderRadius: type === 'lg' ? 10 : 5,
  };

  return (
    <TouchableOpacity
      className={`!items-center !justify-center !overflow-hidden ${className}`}
      activeOpacity={0.7}
      style={[buttonStyles, style]}
      disabled={disabled || isLoading}
      {...other}>
      <BlurView intensity={10} tint="dark" style={StyleSheet.absoluteFill} />
      {isLoading ? (
        <ActivityIndicator size={'small'} color={Colors.white} />
      ) : (
        <View className={'gap-5 flex-row items-center justify-center'}>
          {LeftLogo}
          <Paragraph
            size={type === 'lg' ? 18 : 15}
            weight={type === 'lg' ? '600' : '500'}
            color={
              paragraphColor
                ? paragraphColor
                : isInline
                  ? disabled
                    ? 'mid'
                    : color
                  : 'white'
            }
            {...paragraphProps}>
            {title || children}
          </Paragraph>
          {RightLogo}
        </View>
      )}
    </TouchableOpacity>
  );
};

export default AppButton;
