import React from 'react';
import Carousel, {
  ICarouselInstance,
  Pagination,
} from 'react-native-reanimated-carousel';
import {Dimensions, View} from 'react-native';
import {useSharedValue} from 'react-native-reanimated';
import {Colors} from '@/constants/Colors';
import Review from '@/components/content/delivery/product/Review';
import {layoutWidth} from '@/constants/sizes';
import {useAppSelector} from '@/state/hooks';
import {Paragraph} from '@/components/shared/Paragraph';
import CustomImage from '@/components/shared/CustomImage';

type Props = {};

const data = [...new Array(6).keys()];

const DishReviews: React.FC<Props> = ({}) => {
  const ref = React.useRef<ICarouselInstance>(null);
  const progress = useSharedValue<number>(0);
  const {rating_text} = useAppSelector(
    state => state.systemContentReducer.content,
  );

  const onPressPagination = (index: number) => {
    ref.current?.scrollTo({
      count: index - progress.value,
      animated: true,
    });
  };
  return (
    <View className={'px-layout'}>
      <View className={'flex-row py-layout items-center gap-1'}>
        <Paragraph size={18} color={'primary'}>
          {rating_text}
        </Paragraph>
        <CustomImage
          contentFit={'contain'}
          width={17}
          height={17}
          source={require('../../../../assets/icons/chat.svg')}
        />
      </View>
      <Carousel
        ref={ref}
        width={layoutWidth}
        height={110}
        data={data}
        onProgressChange={progress}
        renderItem={({index}) => <Review />}
      />

      <Pagination.Basic
        progress={progress}
        data={data}
        dotStyle={{backgroundColor: 'rgba(255,255,255,1)', borderRadius: 50}}
        activeDotStyle={{backgroundColor: Colors.primary, borderRadius: 50}}
        containerStyle={{gap: 5, marginTop: 10}}
        onPress={onPressPagination}
      />
    </View>
  );
};

export default DishReviews;
