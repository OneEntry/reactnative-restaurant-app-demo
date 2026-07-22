import React from 'react';
import {TouchableOpacity, View} from 'react-native';
import CustomImage from '@/components/shared/CustomImage';
import {IProductsEntity} from 'oneentry/dist/products/productsInterfaces';
import {Paragraph} from '@/components/shared/Paragraph';
import Price from '@/components/shared/Price';
import {useAppDispatch, useAppSelector} from '@/state/hooks';
import BadgeList from '@/components/shared/BadgeList';
import AppButton from '@/components/shared/AppButton';
import {addToCart, toggleFavorite} from '@/state/reducers/userStateSlice';
import {BlurView} from 'expo-blur';
import {Colors} from '@/constants/Colors';
import Rating from '@/components/shared/Rating';
import {
  getImageDownloadLink,
  getListAttr,
  getNumberAttr,
  getStringAttr,
} from '@/utils/attrs';

type Props = {
  product?: IProductsEntity;
};

const ProductInfo: React.FC<Props> = ({product}) => {
  const {ingredients_text, add_to_cart} = useAppSelector(
    state => state.systemContentReducer.content,
  );
  const dispatch = useAppDispatch();
  const id = product?.id;
  const attributes = product?.attributeValues;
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

  const cookingTime = getNumberAttr(attributes, 'cooking_time');
  const weight = getNumberAttr(attributes, 'weight');
  const calories = getNumberAttr(attributes, 'calories');
  // Top-level `rating` on the product entity is the aggregated backend rating
  // (average of approved review_form ratings) — no per-product attribute exists.
  const ratingValue = product?.rating?.value;

  return (
    <View>
      <View>
        <CustomImage
          width={'full'}
          contentFit={'cover'}
          height={272}
          source={getImageDownloadLink(attributes, 'images')}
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
              {getStringAttr(attributes, 'dish_name')}
            </Paragraph>

            {cookingTime !== undefined && (
              <View className={'gap-2 flex-row items-center'}>
                <CustomImage
                  contentFit={'contain'}
                  width={20}
                  height={20}
                  source={require('../../../../assets/icons/clock.svg')}
                />
                <Paragraph size={14} color={'white'}>
                  {cookingTime} min
                </Paragraph>
              </View>
            )}
          </View>
          <View
            className={
              'h-[50px] w-[70px] rounded-sm bg-primary items-center justify-center'
            }>
            <Price
              price={getNumberAttr(attributes, 'price')}
              currency={getStringAttr(attributes, 'currency')}
              weight={'600'}
              color={'white'}
              size={20}
            />
          </View>
        </View>
        <View className={'flex-row gap-3 items-center justify-start'}>
          {weight !== undefined && (
            <View className={'gap-2 flex-row items-center'}>
              <CustomImage
                contentFit={'contain'}
                width={20}
                height={20}
                source={require('../../../../assets/icons/dish.svg')}
              />
              <Paragraph size={14} color={'white'}>
                {weight}g
              </Paragraph>
            </View>
          )}
          {calories !== undefined && (
            <View className={'gap-2 flex-row items-center'}>
              <CustomImage
                contentFit={'contain'}
                width={20}
                height={20}
                source={require('../../../../assets/icons/callorage.svg')}
              />
              <Paragraph size={14} color={'white'}>
                {calories} kcal
              </Paragraph>
            </View>
          )}
          {typeof ratingValue === 'number' && ratingValue > 0 && (
            <Rating
              paragraphProps={{color: 'white', size: 14}}
              color={Colors.primary}
              rating={ratingValue}
              shorten
              starSize={14}
            />
          )}
        </View>
        <View>
          <Paragraph size={14} color={'primary'}>
            {ingredients_text}:{' '}
            <Paragraph color={'white'}>
              {getListAttr(attributes, 'ingredients').map(i => i.title).join(', ')}
            </Paragraph>
          </Paragraph>
        </View>
        <BadgeList
          disabled={true}
          onSelectItem={() => {}}
          data={getListAttr(attributes, 'preferences').map((item, index) => ({
            title: item.title,
            value: index,
          }))}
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
