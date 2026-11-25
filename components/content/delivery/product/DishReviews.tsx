import React, {useState} from 'react';
import {
  Carousel,
  type CarouselRef,
  Pagination,
} from 'react-native-reanimated-carousel';
import {TouchableOpacity, View} from 'react-native';
import {useSharedValue} from 'react-native-reanimated';
import {Colors} from '@/constants/Colors';
import Review from '@/components/content/delivery/product/Review';
import {layoutWidth} from '@/constants/sizes';
import {useAppSelector} from '@/state/hooks';
import {Paragraph} from '@/components/shared/Paragraph';
import CustomImage from '@/components/shared/CustomImage';
import {useGetProductReviewsQuery} from '@/api';
import ReviewForm from '@/components/content/delivery/product/ReviewForm';

type Props = {
  productId?: number;
};

const DishReviews: React.FC<Props> = ({productId}) => {
  const ref = React.useRef<CarouselRef>(null);
  const progress = useSharedValue<number>(0);
  const {rating_text} = useAppSelector(
    state => state.systemContentReducer.content,
  );
  const [formOpen, setFormOpen] = useState<boolean>(false);

  const {data: reviews, refetch} = useGetProductReviewsQuery(
    {productId: productId ?? 0},
    {skip: !productId},
  );

  const onPressPagination = (index: number) => {
    ref.current?.scrollTo({index, animated: true});
  };

  if (!productId) return null;

  const hasReviews = Array.isArray(reviews) && reviews.length > 0;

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

      {hasReviews ? (
        <>
          <Carousel
            ref={ref}
            style={{width: layoutWidth, height: 110}}
            data={reviews!}
            loop
            progress={progress}
            renderItem={({item}) => <Review review={item} />}
          />
          <Pagination
            progress={progress}
            count={reviews!.length}
            dotStyle={{backgroundColor: 'rgba(255,255,255,1)', borderRadius: 50}}
            activeDotStyle={{backgroundColor: Colors.primary, borderRadius: 50}}
            containerStyle={{gap: 5, marginTop: 10, alignSelf: 'center'}}
            onPress={onPressPagination}
          />
        </>
      ) : (
        <Paragraph size={14} color={'light'}>
          No reviews yet. Be the first to share your experience.
        </Paragraph>
      )}

      <TouchableOpacity onPress={() => setFormOpen(v => !v)} className={'mt-3'}>
        <Paragraph size={14} color={'primary'} weight={'500'}>
          {formOpen ? '− Hide review form' : '+ Leave a review'}
        </Paragraph>
      </TouchableOpacity>

      {formOpen && (
        <ReviewForm
          productId={productId}
          onDone={() => {
            setFormOpen(false);
            refetch();
          }}
        />
      )}
    </View>
  );
};

export default DishReviews;
