import React from 'react';
import {Screen} from '@/components/shared/Screen';
import {Animated, View} from 'react-native';
import ScrollView = Animated.ScrollView;
import ProductContent from '@/components/content/delivery/product/ProductContent';

const Id: React.FC = ({}) => {
  return (
    <Screen isFull edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <ProductContent />
        <View className={'h-24'} />
      </ScrollView>
    </Screen>
  );
};

export default Id;
