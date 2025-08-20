import React, {useState} from 'react';
import {Image, ImageStyle} from 'expo-image';
import {View, ViewStyle} from 'react-native';
import {Colors} from '@/constants/Colors';

type Props = {
  source?: string;
  width: number | 'full';
  height: number | 'full';
  color?: string;
  style?: ImageStyle;
  transparent?: boolean;
  className?: string;
  containerStyle?: ViewStyle;
  rounded?: boolean;
  contentFit?: any | undefined;
};

const CustomImage: React.FC<Props> = ({
  source,
  transparent,
  height,
  width,
  containerStyle,
  style,
  className,
  rounded,
  contentFit,
  color,
}) => {
  const [isLoading, setIsLoading] = useState<boolean>(true);

  return (
    <View
      className={rounded ? `rounded-md` : ''}
      style={[
        {
          backgroundColor:
            (source && !isLoading) || transparent
              ? 'transparent'
              : Colors.muted,
          width: width === 'full' ? '100%' : width,
          height: height === 'full' ? '100%' : height,
        },
        containerStyle,
      ]}>
      {source && (
        <Image
          tintColor={color}
          source={source}
          style={[
            rounded && {borderRadius: 15},
            style,
            {
              width: width === 'full' ? '100%' : width,
              height: height === 'full' ? '100%' : height,
            },
          ]}
          className={className}
          contentFit={contentFit || 'contain'}
          cachePolicy={'memory'}
          transition={520}
          onLoadEnd={() => setIsLoading(false)}
        />
      )}
    </View>
  );
};

export default CustomImage;
