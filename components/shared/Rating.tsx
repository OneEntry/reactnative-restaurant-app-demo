import React, {memo} from 'react';
import {StyleSheet, View} from 'react-native';
import {Paragraph, ParagraphProps} from '@/components/shared/Paragraph';
import CustomImage from '@/components/shared/CustomImage';
import {Colors} from '@/constants/Colors';

interface Props {
  rating: number;
  shorten?: boolean;
  color: string;
  starSize?: number;
  paragraphProps?: ParagraphProps;
}

const Rating: React.FC<Props> = ({
  rating,
  color,
  shorten = false,
  starSize = 15,
  paragraphProps,
}) => {
  if (!shorten) {
    const stars = Array.from(Array(Math.round(rating)).keys());
    const emptyStars = Array.from(Array(5 - Math.round(rating)).keys());
    return (
      <View style={styles.starsContainer}>
        {stars.map((_, index) => (
          <CustomImage
            width={starSize}
            height={starSize}
            key={index}
            source={require('../../assets/icons/allStar.svg')}
          />
        ))}
        {emptyStars.map((_, index) => (
          <CustomImage
            style={{tintColor: Colors.mid}}
            width={starSize}
            height={starSize}
            key={index}
            source={require('../../assets/icons/star.svg')}
          />
        ))}
      </View>
    );
  }

  return (
    <View style={styles.starsContainer}>
      <CustomImage
        width={starSize}
        height={starSize}
        source={require('../../assets/icons/allStar.svg')}
      />
      <Paragraph color={'dark'} size={18} weight={'400'} {...paragraphProps}>
        {rating}
      </Paragraph>
    </View>
  );
};

const styles = StyleSheet.create({
  starsContainer: {
    flexDirection: 'row',
    gap: 5,
    alignItems: 'center',
  },
});

export default memo(Rating);
