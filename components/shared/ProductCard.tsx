import React from 'react';
import {Pressable, View} from 'react-native';
import CustomImage from '@/components/shared/CustomImage';
import {Paragraph} from '@/components/shared/Paragraph';
import {IProductsEntity} from 'oneentry/dist/products/productsInterfaces';
import {router} from 'expo-router';
import Rating from '@/components/shared/Rating';
import {Colors} from '@/constants/Colors';
import AddToCartButton from '@/components/shared/AddToCartButton';
import {layoutWidth} from '@/constants/sizes';
import {useAppDispatch, useAppSelector} from '@/state/hooks';
import {addViewed} from '@/state/reducers/userStateSlice';
import {getImageDownloadLink, getNumberAttr, getStringAttr} from '@/utils/attrs';

type Props = {
  product: IProductsEntity;
  index?: number;
};

const ProductCard: React.FC<Props> = ({product, index}) => {
  const isViewed = useAppSelector(state => state.userStateReducer.viewed.hasOwnProperty(product.id));
  const {viewed_text} = useAppSelector(state => state.systemContentReducer.content);
  const dispatch = useAppDispatch();

  const onCardPress = () => {
    dispatch(addViewed(String(product.id)));
    router.push(`/(delivery)/product/${product.id}` as any);
  };

  if (!product?.attributeValues) {
    return null;
  }

  return (
    <View
      className={
        (index ?? 0) % 2 === 0
          ? 'flex-1 items-start justify-start'
          : 'flex-1 items-end justify-end'
      }>
      <Pressable style={{width: layoutWidth / 2 - 10}} onPress={onCardPress} className={'gap-3 flex-1'}>
        <View className={'relative'}>
          {isViewed && (
            <View className={'absolute top-1 z-50 right-1 bg-muted p-1 px-2 rounded-sm'}>
              <Paragraph size={10} weight={'500'} color={'white'}>
                {viewed_text}
              </Paragraph>
            </View>
          )}
          <CustomImage
            source={getImageDownloadLink(product, 'images')}
            rounded={false}
            width={layoutWidth / 2 - 10}
            height={layoutWidth / 2 - 10}
          />
          <View className={'absolute bottom-0 w-full'}>
            <View className={'absolute w-full h-full bg-black opacity-70'} />
            <View className={'px-2 py-2 justify-between flex-row'}>
              {(() => {
                // `cooking_time` on the product entity is an `integer` attribute — use getNumberAttr.
                const t = getNumberAttr(product, 'cooking_time');
                return t !== undefined ? <Paragraph>{t}m</Paragraph> : <View />;
              })()}
              {(() => {
                // `weight` on the product entity is an `integer` attribute — using getStringAttr returned "" and left the bare `g` unit visible.
                const w = getNumberAttr(product, 'weight');
                return w !== undefined ? <Paragraph>{w}g</Paragraph> : <View />;
              })()}
              {typeof product?.rating?.value === 'number' && product.rating.value > 0 ? (
                <View>
                  <Rating
                    paragraphProps={{color: 'white', size: 14}}
                    color={Colors.primary}
                    rating={product.rating.value}
                    shorten
                    starSize={14}
                  />
                </View>
              ) : (
                <View />
              )}
            </View>
          </View>
        </View>
        <Paragraph className={'h-[40px] w-[165px]'} size={15} color={'white'}>
          {getStringAttr(product, 'dish_name')}
        </Paragraph>
        <AddToCartButton product={product} />
      </Pressable>
    </View>
  );
};

export default ProductCard;
