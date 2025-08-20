import React, {useEffect} from 'react';
import {FlashList} from '@shopify/flash-list';
import ProductCard from '@/components/shared/ProductCard';
import {useGetBlockByMarkerQuery, useGetProductsByPageUrlQuery} from '@/api';
import {ActivityIndicator, View} from 'react-native';
import {IProductEntity} from 'oneentry/dist/products/productsInterfaces';
import {Paragraph} from '@/components/shared/Paragraph';
import {useAppDispatch} from '@/state/hooks';
import {setPrices} from '@/state/reducers/catalogParamsSlice';

type Props = {
  marker: string;
  background?: string;
};

const BlockOfProducts: React.FC<Props> = ({marker, background}) => {
  const {data, isLoading, error} = useGetBlockByMarkerQuery({
    marker: marker,
  });
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (data?.similarProducts && data?.similarProducts?.items[0] && data?.similarProducts?.items[0]?.additional?.prices) {
      dispatch(setPrices(data?.similarProducts?.items[0]?.additional?.prices));
    }
  }, [data]);

  const loadMore = () => {};

  return (
    <View
      style={{backgroundColor: !isLoading ? background : 'transparent'}}
      className={'gap-5 py-3 px-layout flex-1'}>
       <Paragraph color={'primary'} weight={'500'} size={18}>
        {data?.localizeInfos?.title}
      </Paragraph>
      <FlashList<IProductEntity>
        data={data?.similarProducts?.items || []}
        keyExtractor={item => item.id.toString()}
        renderItem={({item, index}) => (
          <ProductCard index={index} product={item} />
        )}
        numColumns={2}
        scrollEnabled={false}
        showsVerticalScrollIndicator={false}
        estimatedItemSize={230}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        contentContainerStyle={{paddingBottom: 16}}
        ItemSeparatorComponent={() => <View className={'h-5'} />}
        ListEmptyComponent={() =>
          isLoading ? null : (

            <Paragraph size={16} color={'light'}>
              {// @ts-ignore
                error?.message?.toString()
              }
            </Paragraph>
          )
        }
        ListFooterComponent={
          isLoading ? (
            <View className={'w-full flex-1 animate-pulse bg-light'} />
          ) : null
        }
      />
    </View>
  );
};

export default BlockOfProducts;
