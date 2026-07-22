import React from 'react';
import {Screen} from '@/components/shared/Screen';
import FiltersBlock from '@/components/content/delivery/menu/FiltersBlock';
import BlockOfProducts from '@/components/shared/BlockOfProducts';
import {ActivityIndicator, Animated, FlatList, View} from 'react-native';
import ScrollView = Animated.ScrollView;
import {useGetPageQuery, useGetProductsQuery} from '@/api';
import {Colors} from '@/constants/Colors';
import {useAppSelector} from '@/state/hooks';
import {IProductsEntity} from 'oneentry/dist/products/productsInterfaces';
import ProductCard from '@/components/shared/ProductCard';
import {Paragraph} from '@/components/shared/Paragraph';
import {FlashList} from '@shopify/flash-list';
import ParamsCatalog from '@/components/content/delivery/menu/ParamsCatalog';
import BlocksCatalog from '@/components/content/delivery/menu/BlocksCatalog';

type Props = {};

const Menu: React.FC<Props> = ({}) => {
  const {search, filters} = useAppSelector(state => state.catalogParamsReducer);

  return (
    <Screen background isFull edges={['header']}>
        <View className={'px-layout'}>
          <FiltersBlock />
        </View>
        {search || Object.keys(filters).length ? (
          <ParamsCatalog />
          ) : (
            <BlocksCatalog />
        )}
    </Screen>
  );
};

export default Menu;
