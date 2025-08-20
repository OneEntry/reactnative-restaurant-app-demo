import React, {useEffect} from 'react';
import {useGetProductsQuery} from '@/api';
import {ActivityIndicator, View} from 'react-native';
import {IProductEntity} from 'oneentry/dist/products/productsInterfaces';
import ProductCard from '@/components/shared/ProductCard';
import {Paragraph} from '@/components/shared/Paragraph';
import {FlashList} from '@shopify/flash-list';
import {useAppSelector} from '@/state/hooks';
import {selectAllFilters} from '@/state/reducers/catalogParamsSlice';

type Props = {

}

const LIMIT = 4;
const ParamsCatalog: React.FC<Props> = ({}) => {
  const {filters, search} = useAppSelector(state => state.catalogParamsReducer);

  const [offset, setOffset] = React.useState(0);
  const [products, setProducts] = React.useState<IProductEntity[]>([]);
  const {data, isLoading, error, isFetching} = useGetProductsQuery({search, filters: Object.values(filters),  sortKey: 'position', sortOrder: 'ASC', offset, limit: LIMIT});

  useEffect(() => {
    if (data) {
      setProducts(prev => offset > 0 ? [...prev, ...data] : data);
    }
  }, [data]);

  useEffect(() => {
    setOffset(0);
    setProducts([]);
  }, [search, filters]);

  const loadMore = () => {
    if (isFetching) {
      return;
    }
    setOffset(offset + LIMIT);
  };

  return(
    <View
      className={'gap-5 py-3 px-layout h-full'}>
      <FlashList<IProductEntity>
        data={products}
        keyExtractor={item => item.id.toString()}
        renderItem={({item, index}) => (
          <ProductCard index={index} product={item} />
        )}
        numColumns={2}
        scrollEnabled={true}
        showsVerticalScrollIndicator={false}
        estimatedItemSize={230}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        contentContainerStyle={{paddingBottom: 16}}
        ItemSeparatorComponent={() => <View className={'h-5'} />}
        ListEmptyComponent={() =>
          isLoading ? null :
            error ? (
                <Paragraph size={16} color={'light'}>
                  { // @ts-ignore
                    error?.message?.toString()
                  }
                </Paragraph>
            ) : (
              <Paragraph size={16} color={'light'}>
                Empty list
              </Paragraph>
            )
        }
        ListFooterComponent={
          isLoading ? (
            <ActivityIndicator
              size="small"
              color="#888"
              style={{padding: 10}}
            />
          ) : <View className={'p-24'} />
        }
      />
    </View>
  );
};

export default ParamsCatalog;
