import React from 'react';
import {TouchableOpacity, View} from 'react-native';
import {IProductEntity} from 'oneentry/dist/products/productsInterfaces';
import {useAppDispatch} from '@/state/hooks';
import {
  addToCart,
  decreaseQuantity,
  removeFromCart,
} from '@/state/reducers/userStateSlice';
import CustomImage from '@/components/shared/CustomImage';
import {Paragraph} from '@/components/shared/Paragraph';
import Price from '@/components/shared/Price';
import {Counter} from '@/components/shared/Counter';

type Props = {
  product?: IProductEntity;
  initialCount?: number;
};

const CheckoutProductCard: React.FC<Props> = ({product, initialCount}) => {
  return (
    <View className={'flex-row items-center gap-4 justify-between'}>
      <View>
        <CustomImage
          width={70}
          height={70}
          source={product?.attributeValues?.cover?.value?.downloadLink}
        />
      </View>
      <View className={'justify-between py-1 h-[70px] flex-1'}>
        <Paragraph size={14} weight={'400'} color={'white'}>
          {product?.attributeValues?.name?.value}
        </Paragraph>
        <View className={'flex-row items-center gap-3'}>
          {product?.attributeValues?.weight?.value &&
            <Paragraph size={14} weight={'400'} color={'primary'}>
              {product?.attributeValues?.weight?.value}g
            </Paragraph>
          }
          <Price
            price={product?.price || 0}
            currency={product?.attributeValues?.currency?.value}
            size={20}
            weight={'500'}
            color={'white'}
          />
        </View>
      </View>

      <View
        className={
          'border-white border-sm rounded-sm h-[45px] w-[35px] justify-center items-center'
        }>
        <Paragraph
          className={'text-center'}
          size={14}
          weight={'400'}
          color={'primary'}>
          x{initialCount}
        </Paragraph>
      </View>
    </View>
  );
};

export default CheckoutProductCard;
