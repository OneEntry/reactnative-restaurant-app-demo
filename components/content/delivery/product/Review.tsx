import React from 'react';
import {View} from 'react-native';
import {Paragraph} from '@/components/shared/Paragraph';
import dayjs from 'dayjs';
import Rating from '@/components/shared/Rating';
import {Colors} from '@/constants/Colors';

type Props = {};

const Review: React.FC<Props> = ({}) => {
  return (
    <View className={'gap-2'}>
      <View className={'flex-row items-center justify-between'}>
        <View className={'flex-row items-center gap-1'}>
          <Rating color={Colors.primary} rating={4.4} shorten={false} />
          <Paragraph size={15} color={'white'}>
            Robert F.
          </Paragraph>
        </View>
        <Paragraph size={15} color={'white'}>
          {dayjs().format('DD.MM.YYYY')}
        </Paragraph>
      </View>
      <Paragraph size={14} color={'white'}>
        The developers' and CMS users' vast, unique experience became the basis
        of HeadlessCMS OneEntry. We know what the users want, so we took into
        account the needs of business owners
      </Paragraph>
    </View>
  );
};

export default Review;
