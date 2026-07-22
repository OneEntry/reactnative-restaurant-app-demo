import React, {useMemo, useRef} from 'react';
import {View} from 'react-native';
import {Paragraph} from '@/components/shared/Paragraph';
import {useGetBlockByMarkerQuery, useGetNestedPagesQuery} from '@/api';
import BlogCard from '@/components/content/delivery/menu/BlogCard';
import Carousel, {ICarouselInstance, Pagination} from 'react-native-reanimated-carousel';
import {useSharedValue} from 'react-native-reanimated';
import {layoutWidth} from '@/constants/sizes';
import {Colors} from '@/constants/Colors';

type Props = {
  marker: string;
}

const AUTOPLAY_INTERVAL = 5000;
const SLIDE_HEIGHT = 145;
// Promotions parent page: same source of banners as nextjs-restaurant's getBlogBanners.
const PROMOTIONS_PARENT_URL = 'promotions';

const ActionsBlock: React.FC<Props> = ({marker}) => {
  const {data: block} = useGetBlockByMarkerQuery({marker});
  const {data: pages} = useGetNestedPagesQuery({url: PROMOTIONS_PARENT_URL});

  const bannerPages = useMemo(() => {
    if (!pages?.length) return [];
    return [...pages].sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
  }, [pages]);

  const ref = useRef<ICarouselInstance>(null);
  const progress = useSharedValue<number>(0);

  const onPressPagination = (index: number) => {
    ref.current?.scrollTo({
      count: index - progress.get(),
      animated: true,
    });
  };

  if (bannerPages.length === 0) return null;

  return (
    <View
      style={{backgroundColor: 'transparent'}}
      className={'gap-5 pb-5 pt-[23px] px-layout flex-1'}>
      <Paragraph color={'primary'} weight={'500'} size={18}>
        {(block?.attributeValues?.title?.value as string | undefined) ?? ''}
      </Paragraph>
      <View>
        <Carousel
          ref={ref}
          width={layoutWidth}
          height={SLIDE_HEIGHT}
          data={bannerPages}
          loop={bannerPages.length > 1}
          autoPlay={bannerPages.length > 1}
          autoPlayInterval={AUTOPLAY_INTERVAL}
          onProgressChange={progress}
          renderItem={({item}) => <BlogCard id={item.id} />}
        />
        {bannerPages.length > 1 && (
          <Pagination.Basic
            progress={progress}
            data={bannerPages}
            dotStyle={{backgroundColor: 'rgba(255,255,255,0.5)', borderRadius: 50, width: 8, height: 8}}
            activeDotStyle={{backgroundColor: Colors.primary, borderRadius: 50, width: 24, height: 8}}
            containerStyle={{gap: 6, marginTop: 12}}
            onPress={onPressPagination}
          />
        )}
      </View>
    </View>
  );
};

export default ActionsBlock;
