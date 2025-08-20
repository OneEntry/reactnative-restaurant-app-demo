import React, {useEffect} from 'react';
import {View} from 'react-native';
import {useGetPagesByUrlsQuery} from '@/api';
import {addUniqueRestaurants, selectRestaurantById} from '@/state/reducers/restaurantsSlice';
import {useAppDispatch, useAppSelector} from '@/state/hooks';
import Carousel, {ICarouselInstance, Pagination} from 'react-native-reanimated-carousel';
import {layoutWidth, screenWidth} from '@/constants/sizes';
import Review from '@/components/content/delivery/product/Review';
import {Colors} from '@/constants/Colors';
import {useSharedValue} from 'react-native-reanimated';
import CustomImage from '@/components/shared/CustomImage';
import {Paragraph} from '@/components/shared/Paragraph';
import MapView, {Marker, PROVIDER_DEFAULT, UrlTile} from 'react-native-maps';
import RestaurantMap from '@/components/content/booking/RestaurantsPage/RestaurantMap';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

type Props = {
  selectedRestaurant?: number;
}

const RestaurantInfo: React.FC<Props> = ({selectedRestaurant}) => {
  const {data} = useGetPagesByUrlsQuery({urls: ['restaurants']});
  const selected = useAppSelector(selectRestaurantById(selectedRestaurant || 0));
  const {info_text} = useAppSelector(state => state.systemContentReducer.content);
  const {top} = useSafeAreaInsets();

  const ref = React.useRef<ICarouselInstance>(null);
  const progress = useSharedValue<number>(0);

  const onPressPagination = (index: number) => {
    ref.current?.scrollTo({
      count: index - progress.value,
      animated: true,
    });
  };

  const restaurantData = selected || data?.[0];

  return (
    <View>
      <View className={'mb-4'}>
        <Carousel
          ref={ref}
          width={screenWidth}
          height={280 + top}
          data={restaurantData?.attributeValues?.photos?.value || []}
          onProgressChange={progress}
          renderItem={({item, index}) => <CustomImage width={screenWidth} height={280 + top} source={item?.downloadLink} />}
        />

        <Pagination.Basic
          progress={progress}
          data={restaurantData?.attributeValues?.photos?.value || []}
          dotStyle={{backgroundColor: 'rgba(255,255,255,1)', borderRadius: 50}}
          activeDotStyle={{backgroundColor: Colors.primary, borderRadius: 50}}
          containerStyle={{gap: 5}}
          onPress={onPressPagination}
        />
      </View>
      <View className={'px-layout items-center justify-center gap-4'}>
        <Paragraph size={20} weight={'500'} color={'white'}>
          {restaurantData?.localizeInfos?.title}
        </Paragraph>
        <Paragraph style={{textAlign: 'justify'}} size={16} weight={'400'}>
          {restaurantData?.attributeValues?.description?.value[0]?.plainValue}
        </Paragraph>
        <View className={'flex-row justify-between w-full'}>
          {restaurantData?.attributeValues?.comforts?.value?.slice(0, 3)?.map((item, index) => (
            <View key={index} className={'rounded-full border-sm border-primary items-center justify-center py-4 w-[100px] h-[100px] gap-1'}>
              <CustomImage width={75} height={41} source={item?.extended?.value?.downloadLink} />
              <Paragraph className={'text-center w-[75px]'} size={12} weight={'400'} color={'primary'}>{item?.title}</Paragraph>
            </View>
          ))}
        </View>
        <View className={'items-start justify-start w-full gap-4'}>
          <Paragraph size={20} weight={'500'} color={'white'}>{info_text}</Paragraph>
          <Paragraph size={16} weight={'400'} color={'white'}>Contact phone: {restaurantData?.attributeValues?.phone?.value}</Paragraph>
          <RestaurantMap selected={selected} />
        </View>
      </View>
    </View>
  );
};

export default RestaurantInfo;
