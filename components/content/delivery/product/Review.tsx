import React from 'react';
import {View} from 'react-native';
import {Paragraph} from '@/components/shared/Paragraph';
import Rating from '@/components/shared/Rating';
import {Colors} from '@/constants/Colors';
import type {ProductReview} from '@/api/methods/RTKApi';

type Props = {
  review: ProductReview;
};

const Review: React.FC<Props> = ({review}) => {
  return (
    <View className={'gap-2'}>
      <View className={'flex-row items-center justify-between'}>
        <View className={'flex-row items-center gap-1'}>
          <Rating color={Colors.primary} rating={review.rating} shorten={false} />
          <Paragraph size={15} color={'white'}>
            {review.author}
          </Paragraph>
        </View>
        <Paragraph size={15} color={'white'}>
          {review.date}
        </Paragraph>
      </View>
      {!!review.text && (
        <Paragraph size={14} color={'white'}>
          {review.text}
        </Paragraph>
      )}
    </View>
  );
};

export default Review;
