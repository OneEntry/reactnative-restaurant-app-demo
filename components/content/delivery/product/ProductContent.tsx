import React from 'react';
import {useLocalSearchParams} from 'expo-router';
import {useGetProductByIdQuery} from '@/api';
import {View} from 'react-native';
import ProductInfo from '@/components/content/delivery/product/ProductInfo';
import DishReviews from '@/components/content/delivery/product/DishReviews';
import BlockOfProducts from '@/components/shared/BlockOfProducts';

type Props = {};

const ProductContent: React.FC<Props> = ({}) => {
  const {id} = useLocalSearchParams();
  const {data, isLoading, error} = useGetProductByIdQuery({
    id: parseInt(id as string),
  });

  if (error) throw new Error(error.toString());
  if (!id) throw new Error('No id provided');

  if (isLoading) {
    return null;
  }
  return (
    <View>
      <ProductInfo attributes={data?.attributeValues} id={data?.id} />
      <DishReviews />
      <View className={'mt-5'}>
        {data?.blocks?.includes('similar_dishes') && (
          <BlockOfProducts marker={'similar_dishes'} />
        )}
      </View>
    </View>
  );
};

export default ProductContent;
