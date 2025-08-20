import React from 'react';
import {TouchableOpacity, View} from 'react-native';
import CustomImage from '@/components/shared/CustomImage';
import {IAttributeValues} from 'oneentry/dist/base/utils';
import {Paragraph} from '@/components/shared/Paragraph';
import Price from '@/components/shared/Price';
import {useAppDispatch, useAppSelector} from '@/state/hooks';
import BadgeList from '@/components/shared/BadgeList';
import AppButton from '@/components/shared/AppButton';
import {addToCart, toggleFavorite} from '@/state/reducers/userStateSlice';
import {BlurView} from 'expo-blur';
import {Colors} from '@/constants/Colors';

type Props = {
  attributes?: IAttributeValues;
  id?: number;
};

const ProductInfo: React.FC<Props> = ({attributes, id}) => {
  const {ingredients_text, add_to_cart} = useAppSelector(
    state => state.systemContentReducer.content,
  );
  const dispatch = useAppDispatch();
  const isFavorite = useAppSelector(
    state => state.userStateReducer.favorites.find(item => item === id),
  )

  const onAddFavorites = () => {
    if (id) {
      dispatch(toggleFavorite(id));
    }
  };

  const onAddToCart = () => {
    if (id) {
      dispatch(addToCart({id}));
    }
  };

  if (!attributes) {
    return null;
  }

  return (
    <View>
      <View>
        <CustomImage
          width={'full'}
          contentFit={'cover'}
          height={272}
          source={attributes?.cover?.value?.downloadLink}
          rounded={false}
        />
        <View className={'absolute bottom-5 right-5 z-50'}>
          <TouchableOpacity onPress={onAddFavorites} className={'rounded-full bg-muted p-2'}>
            <CustomImage
              width={20}
              height={20}
              source={require('@/assets/icons/heart.png')}
              color={isFavorite ? Colors.primary : Colors.white}
            />
            <BlurView />
          </TouchableOpacity>
        </View>
      </View>
      <View className={'pt-5 gap-[15px] px-layout'}>
        <View className={'flex-row justify-between items-start gap-3'}>
          <View className={'flex-1 gap-3'}>
            <Paragraph size={20} weight={'600'} color={'white'}>
              {attributes?.name?.value}
            </Paragraph>

            <View className={'gap-2 flex-row items-center'}>
              <CustomImage
                contentFit={'contain'}
                width={20}
                height={20}
                source={require('../../../../assets/icons/clock.svg')}
              />
              <Paragraph size={14} color={'white'}>
                {attributes?.cooking_time?.value} min
              </Paragraph>
            </View>
          </View>
          <View
            className={
              'h-[50px] w-[70px] rounded-sm bg-primary items-center justify-center'
            }>
            <Price
              price={attributes?.price?.value}
              currency={attributes?.currency?.value}
              weight={'600'}
              color={'white'}
              size={20}
            />
          </View>
        </View>
        <View className={'flex-row gap-3 items-center justify-start'}>
          <View className={'gap-2 flex-row items-center'}>
            <CustomImage
              contentFit={'contain'}
              width={20}
              height={20}
              source={require('../../../../assets/icons/dish.svg')}
            />
            <Paragraph size={14} color={'white'}>
              {attributes?.weight?.value}g
            </Paragraph>
          </View>
          <View className={'gap-2 flex-row items-center'}>
            <CustomImage
              contentFit={'contain'}
              width={20}
              height={20}
              source={require('../../../../assets/icons/callorage.svg')}
            />
            <Paragraph size={14} color={'white'}>
              {attributes?.calorrage?.value}g
            </Paragraph>
          </View>
          <View className={'gap-2 flex-row items-center'}>
            <CustomImage
              contentFit={'contain'}
              width={20}
              height={20}
              source={require('../../../../assets/icons/star.svg')}
            />
            <Paragraph size={14} color={'white'}>
              {attributes?.rating?.value}
            </Paragraph>
          </View>
        </View>
        <View>
          <Paragraph size={14} color={'primary'}>
            {ingredients_text}:{' '}
            <Paragraph color={'white'}>
              {attributes?.ingredients?.value}
            </Paragraph>
          </Paragraph>
        </View>
        <BadgeList
          disabled={true}
          onSelectItem={() => {}}
          data={attributes?.preferences?.value}
        />
        <AppButton
          className={'my-2'}
          onPress={onAddToCart}
          paragraphColor={'white'}
          RightLogo={
            <CustomImage
              contentFit={'contain'}
              width={18}
              height={18}
              source={require('../../../../assets/icons/cart.svg')}
            />
          }
          color={'primary'}>
          {add_to_cart?.toUpperCase()}
        </AppButton>
      </View>
    </View>
  );
};

export default ProductInfo;
